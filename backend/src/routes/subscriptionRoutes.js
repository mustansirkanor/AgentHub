import express from 'express'
import { protect } from '../middleware/auth.js'
import { checkout, getMyPlan } from '../controllers/subscriptionController.js'

const router = express.Router()

// Create or update subscription after successful payment
router.post('/checkout', protect, checkout)

// Get current user's plan
router.get('/my-plan', protect, getMyPlan)

export default router
