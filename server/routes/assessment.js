import express from 'express'
import { verifyToken } from '../middleware/auth.js'
import {
  submitInitialAssessment,
  submitProgrammingAssessment,
  getAssessment,
  getUserAssessments
} from '../controllers/assessmentController.js'
import {
  getProgrammingProblem,
  getProblemSet,
  getUserAttemptedProblems
} from '../controllers/problemController.js'

const router = express.Router()

router.post('/initial', verifyToken, submitInitialAssessment)
router.post('/programming', verifyToken, submitProgrammingAssessment)
router.get('/user', verifyToken, getUserAssessments)
router.get('/problems/next', verifyToken, getProgrammingProblem)
router.get('/problems/set', verifyToken, getProblemSet)
router.get('/problems/attempted', verifyToken, getUserAttemptedProblems)
router.get('/:assessmentId', verifyToken, getAssessment)

export default router
