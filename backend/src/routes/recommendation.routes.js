import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { recommendJobs } from '../controllers/recommendation.controller.js'

const router = Router()

router.get('/jobs', authenticate, recommendJobs)

export default router

