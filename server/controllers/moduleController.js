import { db } from '../firebase.js'
import { generateLearningModule } from '../services/moduleGenerator.js'
import { logger } from '../utils/logger.js'

export async function getRecommendedModules(req, res) {
  try {
    const { uid } = req.user

    logger.info(`📚 Generating personalized module recommendations for user: ${uid}`)

    // Get user profile (contains skill level and weaknesses from initial assessment)
    const userDoc = await db.collection('users').doc(uid).get()
    let userData = userDoc.data() || {}

    // Migration: If user profile doesn't have weaknesses/strengths, fetch from latest initial assessment
    if (!userData.weaknesses || !userData.strengths || userData.weaknesses.length === 0) {
      console.log(`⚠️ User profile missing assessment data. Weaknesses: ${userData.weaknesses?.length || 0}, Strengths: ${userData.strengths?.length || 0}`)
      console.log(`   Searching for initial assessment in subcollection...`)
      
      try {
        // Fetch without orderBy to avoid composite index requirement
        const initialAssessmentQuery = await db
          .collection('users')
          .doc(uid)
          .collection('assessments')
          .where('type', '==', 'initial')
          .get()
        
        if (!initialAssessmentQuery.empty) {
          // Sort by createdAt in memory to get latest
          const sortedDocs = initialAssessmentQuery.docs.sort((a, b) => {
            const aTime = new Date(a.data().createdAt).getTime()
            const bTime = new Date(b.data().createdAt).getTime()
            return bTime - aTime // Descending order
          })
          const latestAssessment = sortedDocs[0].data()
          console.log(`   ✅ Found initial assessment from ${latestAssessment.createdAt}`)
          console.log(`   Assessment data:`, {
            skillLevel: latestAssessment.skillLevel,
            hasStrengths: !!latestAssessment.strengths,
            strengthsCount: latestAssessment.strengths?.length || 0,
            hasWeaknesses: !!latestAssessment.weaknesses,
            weaknessesCount: latestAssessment.weaknesses?.length || 0
          })
          
          // Generate default weaknesses/strengths if assessment doesn't have them
          let strengths = latestAssessment.strengths || []
          let weaknesses = latestAssessment.weaknesses || []
          
          // Fallback: Generate based on skill level if empty
          if (weaknesses.length === 0) {
            console.log(`   ⚠️ Assessment missing weaknesses, generating defaults for ${latestAssessment.skillLevel}...`)
            weaknesses = getDefaultWeaknesses(latestAssessment.skillLevel || 'Beginner')
          }
          
          if (strengths.length === 0) {
            console.log(`   ⚠️ Assessment missing strengths, generating defaults...`)
            strengths = getDefaultStrengths(latestAssessment.skillLevel || 'Beginner')
          }
          
          // Update user profile with assessment data
          const updateData = {
            skillLevel: latestAssessment.skillLevel || userData.skillLevel || 'Beginner',
            strengths: strengths,
            weaknesses: weaknesses,
            recommendedFocus: latestAssessment.recommendedFocus || [],
            dsaScore: latestAssessment.dsaScore,
            communicationScore: latestAssessment.communicationScore,
            updatedAt: new Date().toISOString()
          }
          
          await db.collection('users').doc(uid).set(updateData, { merge: true })
          userData = { ...userData, ...updateData }
          
          console.log(`   ✅ User profile migrated successfully:`)
          console.log(`      Skill Level: ${updateData.skillLevel}`)
          console.log(`      Strengths: ${updateData.strengths.join(', ')}`)
          console.log(`      Weaknesses: ${updateData.weaknesses.join(', ')}`)
        } else {
          console.log(`   ⚠️ No initial assessment found`)
          // Generate basic defaults based on current skill level
          if (userData.skillLevel) {
            console.log(`   Generating default recommendations for ${userData.skillLevel} level...`)
            userData.weaknesses = getDefaultWeaknesses(userData.skillLevel)
            userData.strengths = getDefaultStrengths(userData.skillLevel)
          }
        }
      } catch (migrationError) {
        console.error(`   ❌ Migration error:`, migrationError)
        // Continue with empty arrays
        userData.weaknesses = userData.weaknesses || []
        userData.strengths = userData.strengths || []
      }
    } else {
      console.log(`   ✅ User profile has assessment data`)
    }

    // Get assessments (only for weak area analysis in dashboard)
    const assessmentsSnapshot = await db
      .collection('users')
      .doc(uid)
      .collection('assessments')
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get()

    const assessments = assessmentsSnapshot.docs.map(doc => doc.data())

    console.log(`🎯 User Skill Level: ${userData.skillLevel || 'Not assessed yet'}`)
    console.log(`📝 Weaknesses from initial assessment: ${userData.weaknesses?.join(', ') || 'None identified'}`)
    console.log(`💪 Strengths from initial assessment: ${userData.strengths?.join(', ') || 'None identified'}`)

    // Generate personalized module recommendations based on initial assessment
    const moduleRecommendations = analyzeAndRecommendModules(userData, assessments)
    
    // Generate weak area recommendations for dashboard (based on programming assessments)
    const weakAreaRecommendations = analyzeWeakAreas(userData, assessments)

    console.log(`✅ Generated ${moduleRecommendations.length} unique module recommendations`)
    console.log(`✅ Generated ${weakAreaRecommendations.length} weak area insights`)

    res.status(200).json({ 
      success: true,
      recommendations: weakAreaRecommendations, // For dashboard compatibility
      moduleRecommendations, // For learning modules page - based on initial assessment
      userLevel: userData.skillLevel || 'Beginner'
    })
  } catch (error) {
    console.error('❌ Get recommendations error:', error)
    res.status(500).json({ error: 'Failed to get recommendations' })
  }
}

export async function generateModule(req, res) {
  try {
    const { uid } = req.user
    const { topic, difficulty, focusArea } = req.body

    // Generate module using AI
    const moduleContent = await generateLearningModule({
      topic,
      difficulty,
      focusArea,
      userId: uid
    })

    // Save module to database
    const moduleDoc = {
      title: moduleContent.title,
      topic,
      difficulty,
      focusArea,
      content: moduleContent.content,
      examples: moduleContent.examples,
      exercises: moduleContent.exercises,
      estimatedTime: moduleContent.estimatedTime,
      createdAt: new Date().toISOString()
    }

    const docRef = await db.collection('users').doc(uid).collection('modules').add(moduleDoc)

    res.status(200).json({
      success: true,
      moduleId: docRef.id,
      module: moduleDoc
    })
  } catch (error) {
    console.error('Generate module error:', error)
    res.status(500).json({ error: 'Failed to generate module' })
  }
}

export async function getUserModules(req, res) {
  try {
    const { uid } = req.user

    const snapshot = await db
      .collection('users')
      .doc(uid)
      .collection('modules')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get()

    const modules = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    res.status(200).json({ modules })
  } catch (error) {
    console.error('Get user modules error:', error)
    res.status(500).json({ error: 'Failed to fetch modules' })
  }
}

export async function getModule(req, res) {
  try {
    const { uid } = req.user
    const { moduleId } = req.params

    const doc = await db.collection('users').doc(uid).collection('modules').doc(moduleId).get()

    if (!doc.exists) {
      return res.status(404).json({ error: 'Module not found' })
    }

    res.status(200).json({
      id: doc.id,
      ...doc.data()
    })
  } catch (error) {
    console.error('Get module error:', error)
    res.status(500).json({ error: 'Failed to fetch module' })
  }
}

export async function markModuleComplete(req, res) {
  try {
    const { uid } = req.user
    const { moduleId } = req.params

    await db.collection('users').doc(uid).collection('modules').doc(moduleId).update({
      completed: true,
      completedAt: new Date().toISOString()
    })

    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Mark complete error:', error)
    res.status(500).json({ error: 'Failed to mark module complete' })
  }
}

function analyzeAndRecommendModules(userData, assessments) {
  const recommendations = []
  const skillLevel = userData?.skillLevel || 'Beginner'
  const weaknesses = userData?.weaknesses || []
  const strengths = userData?.strengths || []
  
  console.log(`📊 User Profile Analysis:`)
  console.log(`   Skill Level: ${skillLevel}`)
  console.log(`   Weaknesses: ${weaknesses.join(', ') || 'None identified'}`)
  console.log(`   Strengths: ${strengths.join(', ') || 'None identified'}`)
  
  const moduleDatabase = getModuleDatabase()
  
  // Priority 1: Modules directly matching user's identified weaknesses from initial assessment
  if (weaknesses.length > 0) {
    console.log(`🎯 Finding modules for weaknesses...`)
    weaknesses.forEach(weakness => {
      const matching = moduleDatabase.filter(m => {
        const weaknessLower = weakness.toLowerCase()
        const topicLower = m.topic.toLowerCase()
        
        // Match by keywords in weakness description
        return (
          topicLower.includes(weaknessLower) ||
          weaknessLower.includes(topicLower) ||
          (weaknessLower.includes('array') && topicLower.includes('array')) ||
          (weaknessLower.includes('string') && topicLower.includes('string')) ||
          (weaknessLower.includes('tree') && topicLower.includes('tree')) ||
          (weaknessLower.includes('graph') && topicLower.includes('graph')) ||
          (weaknessLower.includes('dynamic') && topicLower.includes('dynamic')) ||
          (weaknessLower.includes('recursion') && topicLower.includes('recursion')) ||
          (weaknessLower.includes('sort') && topicLower.includes('sort')) ||
          (weaknessLower.includes('search') && topicLower.includes('search')) ||
          (weaknessLower.includes('hash') && topicLower.includes('hash')) ||
          (weaknessLower.includes('link') && topicLower.includes('link')) ||
          (weaknessLower.includes('stack') && topicLower.includes('stack')) ||
          (weaknessLower.includes('queue') && topicLower.includes('queue'))
        )
      })
      
      matching.forEach(module => {
        if (!recommendations.find(r => r.topic === module.topic)) {
          recommendations.push({
            ...module,
            priority: '⚡',
            reason: `Identified as a weak area in your initial assessment`,
            recommended: true
          })
        }
      })
    })
  }
  
  // Priority 2: Foundation modules for the user's skill level
  console.log(`🏗️ Adding foundation modules for ${skillLevel} level...`)
  const foundationModules = getFoundationModulesForLevel(skillLevel, moduleDatabase)
  foundationModules.forEach(module => {
    if (!recommendations.find(r => r.topic === module.topic)) {
      recommendations.push({
        ...module,
        priority: '⭐',
        reason: `Essential foundation for ${skillLevel} developers`,
        recommended: true
      })
    }
  })
  
  // Priority 3: Next-level modules to help user advance
  if (recommendations.length < 6) {
    console.log(`📈 Adding advancement modules...`)
    const advancementModules = getAdvancementModules(skillLevel, moduleDatabase)
    advancementModules.forEach(module => {
      if (recommendations.length < 8 && !recommendations.find(r => r.topic === module.topic)) {
        recommendations.push({
          ...module,
          priority: '💡',
          reason: `Build on your ${skillLevel} skills`,
          recommended: false
        })
      }
    })
  }
  
  // Priority 4: Communication skills if not already included
  const hasCommunication = recommendations.some(r => r.focusArea === 'communication')
  if (!hasCommunication && recommendations.length < 8) {
    const commModule = moduleDatabase.find(m => 
      m.focusArea === 'communication' && 
      m.level === skillLevel
    )
    if (commModule) {
      recommendations.push({
        ...commModule,
        priority: '💬',
        reason: 'Clear communication is key to technical interviews',
        recommended: false
      })
    }
  }
  
  console.log(`✅ Generated ${recommendations.length} unique personalized recommendations`)
  
  // Return top 8 diverse modules
  return recommendations.slice(0, 8)
}

// Generate default weaknesses based on skill level
function getDefaultWeaknesses(skillLevel) {
  const defaults = {
    'Beginner': ['Algorithm Complexity', 'Problem Solving Approach'],
    'Intermediate': ['Advanced Data Structures', 'Optimization Techniques'],
    'Advanced': ['System Design', 'Complex Algorithm Implementation'],
    'Expert': ['Distributed Systems', 'Advanced Optimization']
  }
  return defaults[skillLevel] || defaults['Beginner']
}

// Generate default strengths based on skill level
function getDefaultStrengths(skillLevel) {
  const defaults = {
    'Beginner': ['Basic Logic', 'Code Structure'],
    'Intermediate': ['Data Structure Usage', 'Algorithm Implementation'],
    'Advanced': ['Complex Problem Solving', 'Code Optimization'],
    'Expert': ['System Architecture', 'Advanced Algorithms']
  }
  return defaults[skillLevel] || defaults['Beginner']
}

// Get foundation modules based on skill level
function getFoundationModulesForLevel(skillLevel, moduleDatabase) {
  const foundations = {
    'Beginner': [
      'Arrays and Strings',
      'Basic Algorithms',
      'Hash Maps and Sets',
      'Two Pointers Technique'
    ],
    'Intermediate': [
      'Binary Trees',
      'Graph Algorithms',
      'Stack and Queue',
      'Recursion and Backtracking'
    ],
    'Advanced': [
      'Dynamic Programming',
      'Advanced Graph Algorithms',
      'Segment Trees'
    ],
    'Expert': [
      'Advanced DP Patterns',
      'Trie Data Structure',
      'System Design'
    ]
  }
  
  const topicNames = foundations[skillLevel] || foundations['Beginner']
  const modules = moduleDatabase.filter(m => topicNames.includes(m.topic))
  
  console.log(`   Found ${modules.length} foundation modules for ${skillLevel}`)
  return modules
}

// Get advancement modules (next level up)
function getAdvancementModules(skillLevel, moduleDatabase) {
  const nextLevel = {
    'Beginner': 'Intermediate',
    'Intermediate': 'Advanced',
    'Advanced': 'Expert',
    'Expert': 'Expert'
  }
  
  const targetLevel = nextLevel[skillLevel] || 'Intermediate'
  const modules = moduleDatabase.filter(m => m.level === targetLevel).slice(0, 2)
  
  console.log(`   Found ${modules.length} advancement modules (${targetLevel} level)`)
  return modules
}

function getModuleDatabase() {
  return [
    // Beginner DSA
    { topic: 'Arrays and Strings', difficulty: 'beginner', focusArea: 'dsa', icon: '📊', level: 'Beginner' },
    { topic: 'Basic Algorithms', difficulty: 'beginner', focusArea: 'dsa', icon: '🔢', level: 'Beginner' },
    { topic: 'Hash Maps and Sets', difficulty: 'beginner', focusArea: 'dsa', icon: '🗂️', level: 'Beginner' },
    { topic: 'Two Pointers Technique', difficulty: 'beginner', focusArea: 'dsa', icon: '👉', level: 'Beginner' },
    { topic: 'Sorting Fundamentals', difficulty: 'beginner', focusArea: 'dsa', icon: '🔀', level: 'Beginner' },
    
    // Intermediate DSA
    { topic: 'Binary Trees', difficulty: 'intermediate', focusArea: 'dsa', icon: '🌳', level: 'Intermediate' },
    { topic: 'Graph Algorithms', difficulty: 'intermediate', focusArea: 'dsa', icon: '🕸️', level: 'Intermediate' },
    { topic: 'Stack and Queue', difficulty: 'intermediate', focusArea: 'dsa', icon: '📚', level: 'Intermediate' },
    { topic: 'Linked Lists', difficulty: 'intermediate', focusArea: 'dsa', icon: '🔗', level: 'Intermediate' },
    { topic: 'Recursion and Backtracking', difficulty: 'intermediate', focusArea: 'dsa', icon: '🔄', level: 'Intermediate' },
    
    // Advanced DSA
    { topic: 'Dynamic Programming', difficulty: 'advanced', focusArea: 'dsa', icon: '⚡', level: 'Advanced' },
    { topic: 'Advanced Graph Algorithms', difficulty: 'advanced', focusArea: 'dsa', icon: '🎯', level: 'Advanced' },
    { topic: 'Segment Trees', difficulty: 'advanced', focusArea: 'dsa', icon: '🌲', level: 'Advanced' },
    { topic: 'Trie Data Structure', difficulty: 'advanced', focusArea: 'dsa', icon: '🔤', level: 'Expert' },
    { topic: 'Advanced DP Patterns', difficulty: 'advanced', focusArea: 'dsa', icon: '💎', level: 'Expert' },
    
    // Development modules
    { topic: 'JavaScript Fundamentals', difficulty: 'beginner', focusArea: 'development', icon: '💻', level: 'Beginner' },
    { topic: 'Python Basics', difficulty: 'beginner', focusArea: 'development', icon: '🐍', level: 'Beginner' },
    { topic: 'React.js Basics', difficulty: 'intermediate', focusArea: 'development', icon: '⚛️', level: 'Intermediate' },
    { topic: 'Node.js Backend', difficulty: 'intermediate', focusArea: 'development', icon: '🟢', level: 'Intermediate' },
    { topic: 'System Design', difficulty: 'advanced', focusArea: 'development', icon: '🏗️', level: 'Advanced' },
    
    // Communication
    { topic: 'Technical Communication', difficulty: 'beginner', focusArea: 'communication', icon: '💬', level: 'Beginner' },
    { topic: 'Code Explanation Skills', difficulty: 'intermediate', focusArea: 'communication', icon: '🗣️', level: 'Intermediate' },
    { topic: 'Interview Communication', difficulty: 'advanced', focusArea: 'communication', icon: '🎤', level: 'Advanced' }
  ]
}

function analyzeWeakAreas(userData, assessments) {
  const recommendations = []

  // Analyze programming assessments
  const programmingAssessments = assessments.filter(a => a.type === 'programming' && a.evaluation)

  if (programmingAssessments.length > 0) {
    const avgLogic = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.logic_score || 0), 0) / programmingAssessments.length
    const avgCode = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.code_score || 0), 0) / programmingAssessments.length
    const avgComm = programmingAssessments.reduce((sum, a) => sum + (a.evaluation.communication_score || 0), 0) / programmingAssessments.length

    if (avgLogic < 7) {
      recommendations.push({
        area: 'Logic & Problem Solving',
        priority: 'high',
        topics: ['Problem Decomposition', 'Algorithm Design', 'Edge Case Analysis'],
        reason: 'Your logic scores suggest improvement needed in algorithmic thinking'
      })
    }

    if (avgCode < 7) {
      recommendations.push({
        area: 'Code Quality',
        priority: 'high',
        topics: ['Clean Code Practices', 'Code Optimization', 'Best Practices'],
        reason: 'Focus on writing cleaner, more efficient code'
      })
    }

    if (avgComm < 7) {
      recommendations.push({
        area: 'Communication Skills',
        priority: 'medium',
        topics: ['Technical Explanation', 'Complexity Analysis', 'Interview Communication'],
        reason: 'Improve your ability to explain technical concepts'
      })
    }
  }

  // DSA recommendations based on skill level
  const level = userData?.skillLevel?.toLowerCase()
  if (level === 'beginner') {
    recommendations.push({
      area: 'Data Structures & Algorithms',
      priority: 'high',
      topics: ['Arrays', 'Strings', 'Basic Sorting', 'Hash Maps'],
      reason: 'Build strong foundation in basic DSA'
    })
  } else if (level === 'intermediate') {
    recommendations.push({
      area: 'Data Structures & Algorithms',
      priority: 'medium',
      topics: ['Trees', 'Graphs', 'Dynamic Programming Basics', 'Binary Search'],
      reason: 'Advance to intermediate DSA concepts'
    })
  } else if (level === 'advanced') {
    recommendations.push({
      area: 'Data Structures & Algorithms',
      priority: 'low',
      topics: ['Advanced DP', 'Graph Algorithms', 'Segment Trees', 'System Design'],
      reason: 'Master advanced topics for competitive interviews'
    })
  }

  return recommendations
}