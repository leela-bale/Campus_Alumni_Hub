import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { upsertAlumniProfile, getAlumniProfile, listAlumni, upsertStudentProfile, getStudentProfile } from '../controllers/profile.controller.js'

const router = Router()

router.get('/alumni', authenticate, listAlumni)
router.get('/alumni/:userId', authenticate, getAlumniProfile)
router.post('/alumni', authenticate, authorize('Alumni'), upsertAlumniProfile)

router.get('/student/:userId?', authenticate, getStudentProfile)
router.post('/student', authenticate, authorize('Student', 'Admin'), upsertStudentProfile)

export default router
