import { UserSubscription } from '../models/Subscription.js'
import User from '../models/User.js'

// Create or update a subscription for the authenticated user
export const checkout = async (req, res) => {
  try {
    const { plan = 'pro', billingCycle = 'monthly', stripeCustomerId, stripeSubscriptionId } = req.body

    console.log('Subscription checkout request:', { user: req.user?._id, body: req.body })

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' })
    }

    // Set subscription dates (simple implementation: 30 days for monthly, 365 for annual)
    const startDate = new Date()
    const endDate = new Date(startDate)
    if (billingCycle === 'annual' || billingCycle === 'year') {
      endDate.setFullYear(endDate.getFullYear() + 1)
    } else {
      endDate.setDate(endDate.getDate() + 30)
    }

    // Upsert UserSubscription document
    const subPayload = {
      user: req.user._id,
      plan,
      status: 'active',
      startDate,
      endDate,
      billingCycle: billingCycle === 'annual' ? 'annual' : 'monthly',
      stripeCustomerId: stripeCustomerId || undefined,
      stripeSubscriptionId: stripeSubscriptionId || undefined,
    }

    const userSubscription = await UserSubscription.findOneAndUpdate(
      { user: req.user._id },
      subPayload,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )

    // Update user's subscription summary on User model
    req.user.subscription = {
      plan,
      status: 'active',
      startDate,
      endDate,
    }
    await req.user.save()

    return res.status(201).json({ success: true, subscription: userSubscription, user: req.user })
  } catch (error) {
    console.error('Subscription checkout error:', error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const getMyPlan = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' })
    }

    // Prefer the UserSubscription document if present
    const userSubscription = await UserSubscription.findOne({ user: req.user._id })

    const result = userSubscription ? userSubscription : req.user.subscription

    return res.status(200).json({ success: true, data: result })
  } catch (error) {
    console.error('Get my plan error:', error)
    return res.status(500).json({ success: false, message: error.message })
  }
}
