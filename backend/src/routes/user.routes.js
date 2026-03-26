import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { me, updateMe, listUsers, approveAlumni, removeUser, listYearsOfPassing, updateMyAvatar, removeMyAvatar } from '../controllers/user.controller.js'
import { upload } from '../middleware/upload.js'

const router = Router()

router.get('/me', authenticate, me)
router.put('/me', authenticate, updateMe)
router.put('/me/avatar', authenticate, upload.single('avatar'), updateMyAvatar)
router.delete('/me/avatar', authenticate, removeMyAvatar)
router.get('/years-of-passing', authenticate, listYearsOfPassing)
router.get('/', authenticate, authorize('Admin'), listUsers)
router.put('/:id/approve', authenticate, authorize('Admin'), approveAlumni)
router.delete('/:id', authenticate, authorize('Admin'), removeUser)

export default router
