import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { createEvent, updateEvent, listEvents, removeEvent, registerInterest, listMyEventInterests } from '../controllers/event.controller.js'
import { upload } from '../middleware/upload.js'

const router = Router()

router.get('/', authenticate, listEvents)
router.get('/my-interests', authenticate, listMyEventInterests)
router.post('/', authenticate, authorize('Admin'), upload.array('images', 10), createEvent)
router.put('/:id', authenticate, authorize('Admin'), upload.array('images', 10), updateEvent)
router.delete('/:id', authenticate, authorize('Admin'), removeEvent)
router.post('/:id/interest', authenticate, registerInterest)

export default router
