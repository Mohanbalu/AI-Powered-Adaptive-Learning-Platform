import { db } from '../firebase.js'
import { evaluateInitialAssessment, evaluateProgrammingAssessment } from '../openai.js'
import { evaluateInitialAssessmentWithLangChain, evaluateProgrammingAssessmentWithLangChain } from '../services/langchainEvaluation.js'
import { logger } from '../utils/logger.js'

export async function submitInitialAssessment(req, res) {
  try {
    const { uid } = req.user
    const assessmentData = req.body

    // Use LangChain for enhanced evaluation
    const evaluation = await evaluateInitialAssessmentWithLangChain(assessmentData)

    const assessmentDoc = {
      type: 'initial',
      ...assessmentData,
      skillLevel: evaluation.skillLevel,
      reasoning: evaluation.reasoning,
      dsaScore: evaluation.dsaScore,
      communicationScore: evaluation.communicationScore,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      recommendedFocus: evaluation.recommendedFocus || [],
      createdAt: new Date().toISOString()
    }

    const docRef = await db.collection('users').doc(uid).collection('assessments').add(assessmentDoc)

    // Update user profile with assessment results
    await db.collection('users').doc(uid).set({
      skillLevel: evaluation.skillLevel,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      recommendedFocus: evaluation.recommendedFocus || [],
      dsaScore: evaluation.dsaScore,
      communicationScore: evaluation.communicationScore,
      lastAssessmentDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }, { merge: true })

    console.log(`✅ User profile updated:`)
    console.log(`   Skill Level: ${evaluation.skillLevel}`)
    console.log(`   Strengths: ${evaluation.strengths?.join(', ') || 'None'}`)
    console.log(`   Weaknesses: ${evaluation.weaknesses?.join(', ') || 'None'}`)

    res.status(200).json({
      success: true,
      assessmentId: docRef.id,
      skillLevel: evaluation.skillLevel
    })
  } catch (error) {
    console.error('Initial assessment error:', error)
    res.status(500).json({ error: 'Failed to process assessment' })
  }
}

export async function submitProgrammingAssessment(req, res) {
  try {
    const { uid } = req.user
    const submissionData = req.body

    // Use LangChain for comprehensive multi-step evaluation
    const evaluation = await evaluateProgrammingAssessmentWithLangChain(submissionData)

    const assessmentDoc = {
      type: 'programming',
      problemId: submissionData.problemId || null,
      problem: submissionData.problem,
      topic: submissionData.topic || 'General',
      difficulty: submissionData.difficulty || 'Medium',
      timeLimit: submissionData.timeLimit || 30,
      timeTaken: submissionData.timeTaken || 0,
      timedOut: submissionData.timedOut || false,
      pseudoCode: submissionData.pseudoCode,
      language: submissionData.language,
      code: submissionData.code,
      explanation: submissionData.explanation,
      evaluation: {
        logic_score: evaluation.logic_score,
        code_score: evaluation.code_score,
        communication_score: evaluation.communication_score,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        suggestions: evaluation.suggestions,
        overallGrade: evaluation.overallGrade,
        detailedFeedback: evaluation.detailedFeedback,
        analysis: evaluation.analysis // LangChain detailed breakdown
      },
      createdAt: new Date().toISOString()
    }

    const docRef = await db.collection('users').doc(uid).collection('assessments').add(assessmentDoc)

    res.status(200).json({
      success: true,
      assessmentId: docRef.id,
      evaluation: assessmentDoc.evaluation
    })
  } catch (error) {
    console.error('Programming assessment error:', error)
    res.status(500).json({ error: 'Failed to process assessment' })
  }
}

export async function getAssessment(req, res) {
  try {
    const { uid } = req.user
    const { assessmentId } = req.params

    const doc = await db.collection('users').doc(uid).collection('assessments').doc(assessmentId).get()

    if (!doc.exists) {
      return res.status(404).json({ error: 'Assessment not found' })
    }

    res.status(200).json({
      id: doc.id,
      ...doc.data()
    })
  } catch (error) {
    console.error('Get assessment error:', error)
    res.status(500).json({ error: 'Failed to fetch assessment' })
  }
}

export async function getUserAssessments(req, res) {
  try {
    const { uid } = req.user

    const snapshot = await db
      .collection('users')
      .doc(uid)
      .collection('assessments')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get()

    const assessments = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    res.status(200).json({ assessments })
  } catch (error) {
    console.error('Get user assessments error:', error)
    res.status(500).json({ error: 'Failed to fetch assessments' })
  }
}
