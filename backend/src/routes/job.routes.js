import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'
import { createJob, listJobs, getJob, removeJob, applyJob, listApplications, listMyApplications } from '../controllers/job.controller.js'

const router = Router()

router.get('/', authenticate, listJobs)
router.get('/applications', authenticate, authorize('Admin'), listApplications)
router.get('/my-applications', authenticate, listMyApplications)
router.get('/:id', authenticate, getJob)
router.post('/', authenticate, authorize('Alumni', 'Admin'), upload.array('images', 10), createJob)
router.delete('/:id', authenticate, authorize('Alumni', 'Admin'), removeJob)
router.post('/:id/apply', authenticate, authorize('Student', 'Alumni', 'Admin'), applyJob)

export default router
