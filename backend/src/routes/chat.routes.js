import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { listMessages, postMessage } from '../controllers/chat.controller.js'

const router = Router()

router.get('/', authenticate, authorize('Student', 'Admin'), listMessages)
router.post('/', authenticate, authorize('Student', 'Admin'), postMessage)

export default router

