import { db } from '../firebase.js'
import { retrieveProblemFromDatabase, retrieveProblemsFromDatabase } from '../services/langchainProblemRetrieval.js'

// Helper function to determine difficulty levels based on skill level and question count
function getDifficultyLevelsForUser(skillLevel, count) {
  const levels = {
    'Beginner': {
      1: ['Easy'],
      2: ['Easy', 'Medium'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Intermediate': {
      1: ['Medium'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Advanced': {
      1: ['Hard'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    },
    'Expert': {
      1: ['Hard'],
      2: ['Medium', 'Hard'],
      3: ['Easy', 'Medium', 'Hard']
    }
  }
  
  return levels[skillLevel]?.[count] || ['Medium']
}

export async function getProgrammingProblem(req, res) {
  try {
    const { uid } = req.user

    // Get user profile
    const userDoc = await db.collection('users').doc(uid).get()
    const userProfile = userDoc.data() || {}

    // Get user's attempted problems
    const assessmentsSnapshot = await db
      .collection('users')
      .doc(uid)
      .collection('assessments')
      .where('type', '==', 'programming')
      .get()

    const attemptedProblems = assessmentsSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: data.problemId,
        title: data.problem,
        topic: data.topic
      }
    })

    // Retrieve problem from curated database using LangChain
    const problem = await retrieveProblemFromDatabase({
      userProfile,
      attemptedProblems
    })

    // Store the problem temporarily for validation later
    await db.collection('users').doc(uid).collection('currentProblems').add({
      ...problem,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
    })

    res.status(200).json({
      success: true,
      problem
    })
  } catch (error) {
    console.error('Get programming problem error:', error)
    res.status(500).json({ error: 'Failed to generate problem' })
  }
}

export async function getProblemSet(req, res) {
  try {
    const { uid } = req.user
    const count = parseInt(req.query.count) || 5

    console.log(`📋 Fetching problem set: count=${count}, uid=${uid}`)

    // Get user profile
    const userDoc = await db.collection('users').doc(uid).get()
    const userProfile = userDoc.data() || {}
    console.log(`👤 User profile: skillLevel=${userProfile.skillLevel || 'Beginner'}`)

    // Get user's attempted problems
    const assessmentsSnapshot = await db
      .collection('users')
      .doc(uid)
      .collection('assessments')
      .where('type', '==', 'programming')
      .get()

    const attemptedProblems = assessmentsSnapshot.docs.map(doc => {
      const data = doc.data()
      return {
        id: data.problemId,
        title: data.problem,
        topic: data.topic
      }
    })
    console.log(`📝 User has attempted ${attemptedProblems.length} problems`)

    // Retrieve problems from curated database using LangChain
    console.log(`🔍 Retrieving ${count} problems from database...`)
    const problems = await retrieveProblemsFromDatabase({
      userProfile,
      attemptedProblems,
      count
    })

    if (!problems || problems.length === 0) {
      throw new Error('No problems retrieved from database')
    }

    console.log(`✅ Retrieved ${problems.length} problems successfully`)

    // Extract difficulties from problems
    const difficulties = problems.map(p => p.difficulty)

    // Store the problem set
    const problemSetDoc = await db.collection('users').doc(uid).collection('problemSets').add({
      problems,
      difficulties,
      createdAt: new Date().toISOString()
    })

    res.status(200).json({
      success: true,
      problemSetId: problemSetDoc.id,
      problems
    })
  } catch (error) {
    console.error('❌ Get problem set error:', error)
    console.error('Error stack:', error.stack)
    res.status(500).json({ error: 'Failed to generate problem set', details: error.message })
  }
}

export async function getUserAttemptedProblems(req, res) {
  try {
    const { uid } = req.user

    // Fetch without orderBy to avoid composite index requirement
    const assessmentsSnapshot = await db
      .collection('users')
      .doc(uid)
      .collection('assessments')
      .where('type', '==', 'programming')
      .get()

    // Sort by createdAt in memory
    const sortedDocs = assessmentsSnapshot.docs.sort((a, b) => {
      const aTime = new Date(a.data().createdAt || 0).getTime()
      const bTime = new Date(b.data().createdAt || 0).getTime()
      return bTime - aTime
    })

    const attemptedProblems = sortedDocs.map(doc => {
      const data = doc.data()
      return {
        id: doc.id,
        title: data.problem,
        topic: data.topic,
        difficulty: data.difficulty,
        submittedAt: data.createdAt,
        score: data.evaluation?.code_score
      }
    })

    res.status(200).json({
      success: true,
      problems: attemptedProblems,
      totalAttempted: attemptedProblems.length
    })
  } catch (error) {
    console.error('Get attempted problems error:', error)
    res.status(500).json({ error: 'Failed to fetch attempted problems' })
  }
}