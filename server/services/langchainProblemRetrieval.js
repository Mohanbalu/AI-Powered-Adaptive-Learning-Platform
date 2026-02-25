import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Get the current file's directory
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load the curated problems database
const problemsDbPath = join(__dirname, '../data/problems-database.json')
let PROBLEMS_DATABASE = []

try {
  const data = readFileSync(problemsDbPath, 'utf-8')
  PROBLEMS_DATABASE = JSON.parse(data)
  console.log(`✅ Loaded ${PROBLEMS_DATABASE.length} problems from database`)
} catch (error) {
  console.error('❌ Failed to load problems database:', error)
  PROBLEMS_DATABASE = []
}

/**
 * Get difficulty levels based on user's skill level
 */
function getDifficultyLevelsForUser(skillLevel) {
  switch (skillLevel) {
    case 'Beginner':
      return ['Easy', 'Medium'] // 70% Easy, 30% Medium
    case 'Intermediate':
      return ['Medium', 'Hard'] // 50% Medium, 50% Hard
    case 'Advanced':
      return ['Hard', 'Medium'] // 80% Hard, 20% Medium
    case 'Expert':
      return ['Hard'] // 100% Hard
    default:
      return ['Easy', 'Medium']
  }
}

/**
 * Get difficulty distribution for multi-problem assessment
 */
function getDifficultyDistribution(skillLevel, count) {
  const difficulties = []
  
  switch (skillLevel) {
    case 'Beginner':
      if (count === 1) difficulties.push('Easy')
      else if (count === 2) difficulties.push('Easy', 'Easy')
      else difficulties.push('Easy', 'Easy', 'Medium')
      break
      
    case 'Intermediate':
      if (count === 1) difficulties.push('Medium')
      else if (count === 2) difficulties.push('Medium', 'Medium')
      else difficulties.push('Medium', 'Medium', 'Hard')
      break
      
    case 'Advanced':
      if (count === 1) difficulties.push('Hard')
      else if (count === 2) difficulties.push('Hard', 'Hard')
      else difficulties.push('Hard', 'Hard', 'Medium')
      break
      
    case 'Expert':
      if (count === 1) difficulties.push('Hard')
      else if (count === 2) difficulties.push('Hard', 'Hard')
      else difficulties.push('Hard', 'Hard', 'Hard')
      break
      
    default:
      // Default to Beginner difficulty distribution
      if (count === 1) difficulties.push('Easy')
      else if (count === 2) difficulties.push('Easy', 'Easy')
      else difficulties.push('Easy', 'Easy', 'Medium')
  }
  
  return difficulties
}

/**
 * Calculate relevance score for a problem based on user profile
 */
function calculateRelevanceScore(problem, userProfile, attemptedProblemIds) {
  let score = 100
  
  // Penalize already attempted problems (exclude them)
  if (attemptedProblemIds.includes(problem.id)) {
    return -1000 // Strong penalty to exclude
  }
  
  // Boost score if problem topic matches user's weak areas
  if (userProfile.weaknesses && Array.isArray(userProfile.weaknesses)) {
    const problemTopic = problem.topic.toLowerCase()
    const matchesWeakness = userProfile.weaknesses.some(weakness => {
      const weaknessLower = weakness.toLowerCase()
      return weaknessLower.includes(problemTopic) || problemTopic.includes(weaknessLower)
    })
    
    if (matchesWeakness) {
      score += 50 // Strong boost for weakness match
    }
  }
  
  // Slight boost for diverse topics
  const topicVariety = ['Arrays', 'Strings', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming']
  if (topicVariety.includes(problem.topic)) {
    score += 10
  }
  
  // Add some randomness to avoid always selecting same problems
  score += Math.random() * 20
  
  return score
}

/**
 * Retrieve a single problem from the curated database
 * Uses intelligent filtering based on user profile
 */
export async function retrieveProblemFromDatabase({ userProfile, attemptedProblems = [] }) {
  try {
    console.log('🔍 Retrieving problem from curated database...')
    
    if (PROBLEMS_DATABASE.length === 0) {
      throw new Error('Problems database is empty or not loaded')
    }
    
    // Determine allowed difficulty levels
    const allowedDifficulties = getDifficultyLevelsForUser(userProfile.skillLevel || 'Beginner')
    
    // Get list of attempted problem IDs
    const attemptedProblemIds = attemptedProblems.map(p => p.id || p.problemId)
    
    // Filter problems by difficulty
    let candidateProblems = PROBLEMS_DATABASE.filter(problem => 
      allowedDifficulties.includes(problem.difficulty)
    )
    
    console.log(`📊 Found ${candidateProblems.length} problems matching difficulty: ${allowedDifficulties.join(', ')}`)
    
    if (candidateProblems.length === 0) {
      // Fallback: allow any difficulty
      candidateProblems = PROBLEMS_DATABASE
    }
    
    // Score and rank problems based on relevance
    const scoredProblems = candidateProblems.map(problem => ({
      problem,
      score: calculateRelevanceScore(problem, userProfile, attemptedProblemIds)
    }))
    
    // Filter out already attempted problems (negative scores)
    const availableProblems = scoredProblems.filter(sp => sp.score > 0)
    
    if (availableProblems.length === 0) {
      console.log('⚠️ All problems attempted, resetting pool...')
      // User has attempted all problems - allow repeats with lower scores
      const resetProblems = scoredProblems.map(sp => ({
        ...sp,
        score: sp.score > 0 ? sp.score : sp.score + 1500 // Make negative scores slightly positive
      }))
      return resetProblems.sort((a, b) => b.score - a.score)[0].problem
    }
    
    // Sort by relevance score (highest first)
    availableProblems.sort((a, b) => b.score - a.score)
    
    // Select top problem
    const selectedProblem = availableProblems[0].problem
    
    console.log(`✅ Selected problem: "${selectedProblem.title}" (${selectedProblem.difficulty}, ${selectedProblem.topic})`)
    console.log(`   Relevance score: ${availableProblems[0].score.toFixed(2)}`)
    
    return selectedProblem
    
  } catch (error) {
    console.error('❌ Problem retrieval error:', error)
    throw new Error(`Failed to retrieve problem: ${error.message}`)
  }
}

/**
 * Retrieve multiple problems for multi-problem assessment
 * Ensures diversity in topics and appropriate difficulty progression
 */
export async function retrieveProblemsFromDatabase({ userProfile, attemptedProblems = [], count = 1 }) {
  try {
    console.log(`🔍 Retrieving ${count} problems from curated database...`)
    
    if (PROBLEMS_DATABASE.length === 0) {
      throw new Error('Problems database is empty or not loaded')
    }
    
    // Get difficulty distribution for this assessment
    const difficultyDistribution = getDifficultyDistribution(userProfile.skillLevel || 'Beginner', count)
    console.log(`📊 Difficulty distribution: ${difficultyDistribution.join(', ')}`)
    
    // Safety check: ensure we have enough difficulties
    if (difficultyDistribution.length < count) {
      console.warn(`⚠️ Difficulty distribution length (${difficultyDistribution.length}) < count (${count}). Padding with 'Easy'.`)
      while (difficultyDistribution.length < count) {
        difficultyDistribution.push('Easy')
      }
    }
    
    // Get attempted problem IDs
    const attemptedProblemIds = attemptedProblems.map(p => p.id || p.problemId)
    
    const selectedProblems = []
    const usedTopics = new Set()
    
    for (let i = 0; i < count; i++) {
      const targetDifficulty = difficultyDistribution[i] || 'Easy'
      
      // Filter by difficulty and not already selected
      let candidates = PROBLEMS_DATABASE.filter(problem => 
        problem.difficulty === targetDifficulty &&
        !selectedProblems.some(sp => sp.id === problem.id)
      )
      
      if (candidates.length === 0) {
        // Fallback: allow any problem not already selected
        candidates = PROBLEMS_DATABASE.filter(problem =>
          !selectedProblems.some(sp => sp.id === problem.id)
        )
      }
      
      // Score candidates
      const scoredCandidates = candidates.map(problem => {
        let score = calculateRelevanceScore(problem, userProfile, attemptedProblemIds)
        
        // Bonus for topic diversity (avoid repeating topics in same assessment)
        if (!usedTopics.has(problem.topic)) {
          score += 30
        }
        
        return { problem, score }
      })
      
      // Filter out attempted (only if enough candidates remain)
      let available = scoredCandidates.filter(sc => sc.score > 0)
      if (available.length === 0) {
        // Allow repeats if necessary
        available = scoredCandidates.map(sc => ({
          ...sc,
          score: sc.score > 0 ? sc.score : sc.score + 1500
        }))
      }
      
      // Sort by score and select best
      available.sort((a, b) => b.score - a.score)
      const selected = available[0].problem
      
      selectedProblems.push(selected)
      usedTopics.add(selected.topic)
      
      console.log(`   Problem ${i + 1}: "${selected.title}" (${selected.difficulty}, ${selected.topic})`)
    }
    
    console.log(`✅ Successfully retrieved ${selectedProblems.length} diverse problems`)
    
    return selectedProblems
    
  } catch (error) {
    console.error('❌ Multi-problem retrieval error:', error)
    throw new Error(`Failed to retrieve problems: ${error.message}`)
  }
}

/**
 * Get problem by ID (for debugging or specific retrieval)
 */
export function getProblemById(problemId) {
  return PROBLEMS_DATABASE.find(p => p.id === problemId)
}

/**
 * Get all problems (for admin/debugging)
 */
export function getAllProblems() {
  return PROBLEMS_DATABASE
}

/**
 * Get problems by difficulty
 */
export function getProblemsByDifficulty(difficulty) {
  return PROBLEMS_DATABASE.filter(p => p.difficulty === difficulty)
}

/**
 * Get problems by topic
 */
export function getProblemsByTopic(topic) {
  return PROBLEMS_DATABASE.filter(p => p.topic.toLowerCase() === topic.toLowerCase())
}

/**
 * Get database statistics
 */
export function getDatabaseStats() {
  const stats = {
    total: PROBLEMS_DATABASE.length,
    byDifficulty: {},
    byTopic: {}
  }
  
  PROBLEMS_DATABASE.forEach(problem => {
    // Count by difficulty
    stats.byDifficulty[problem.difficulty] = (stats.byDifficulty[problem.difficulty] || 0) + 1
    
    // Count by topic
    stats.byTopic[problem.topic] = (stats.byTopic[problem.topic] || 0) + 1
  })
  
  return stats
}
