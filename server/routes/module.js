import express from 'express'
import { verifyToken } from '../middleware/auth.js'
import {
  getRecommendedModules,
  generateModule,
  getUserModules,
  getModule,
  markModuleComplete
} from '../controllers/moduleController.js'

const router = express.Router()

router.get('/recommendations', verifyToken, getRecommendedModules)
router.post('/generate', verifyToken, generateModule)
router.get('/user', verifyToken, getUserModules)
router.get('/:moduleId', verifyToken, getModule)
router.post('/:moduleId/complete', verifyToken, markModuleComplete)

export default router
