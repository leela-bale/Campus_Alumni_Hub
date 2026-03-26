import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { getAnalyticsMetadata, getEntityAnalytics } from '../controllers/analytics.controller.js'

const router = Router()

router.get('/metadata', authenticate, authorize('Admin'), getAnalyticsMetadata)
router.get('/report', authenticate, authorize('Admin'), getEntityAnalytics)

export default router
