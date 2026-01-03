import { apiService } from './api'

class SubscriptionService {
  async checkout(payload) {
    try {
      const response = await apiService.post('/subscription/checkout', payload)
      return response
    } catch (error) {
      console.error('Subscription checkout error:', error)
      throw error
    }
  }

  async getMyPlan() {
    try {
      const response = await apiService.get('/subscription/my-plan')
      return response
    } catch (error) {
      console.error('Get my plan error:', error)
      throw error
    }
  }
}

export const subscriptionService = new SubscriptionService()
export default subscriptionService
