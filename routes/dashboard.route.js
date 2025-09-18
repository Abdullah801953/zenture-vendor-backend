import express from 'express'
import { getSummary, getAnalytics } from '../controllers/dashboard.controller.js'

const router = express.Router()

router.get('/summary', getSummary)
router.get('/analytics', getAnalytics)

export default router
