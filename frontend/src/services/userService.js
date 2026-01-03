import { apiService } from './api'

class UserService {
  async getUsageStats() {
    try {
      const response = await apiService.get('/users/stats')
      if (response.success) {
        return {
          success: true,
          stats: response.data || {
            requestsThisMonth: 0,
            totalRequests: 0
          }
        }
      }
      // Return default data if API call succeeds but no data
      return {
        success: true,
        stats: {
          requestsThisMonth: 0,
          totalRequests: 0
        }
      }
    } catch (error) {
      console.error('Error fetching usage stats:', error)
      // Return default data on error instead of throwing
      return {
        success: false,
        stats: {
          requestsThisMonth: 0,
          totalRequests: 0
        }
      }
    }
  }

  async getUserProfile(userId) {
    try {
      const response = await apiService.get(`/users/${userId}`)
      if (response.success) {
        return {
          success: true,
          user: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch profile')
    } catch (error) {
      console.error('Error fetching profile:', error)
      throw error
    }
  }

  async updateProfile(userId, profileData) {
    try {
      const response = await apiService.put(`/users/${userId}`, profileData)
      if (response.success) {
        return {
          success: true,
          user: response.data
        }
      }
      throw new Error(response.message || 'Failed to update profile')
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  async deleteAccount(userId) {
    try {
      const response = await apiService.delete(`/users/${userId}`)
      if (response.success) {
        return {
          success: true,
          message: response.message
        }
      }
      throw new Error(response.message || 'Failed to delete account')
    } catch (error) {
      console.error('Error deleting account:', error)
      throw error
    }
  }

  async getDashboardStats() {
    try {
      const response = await apiService.get('/dashboard/stats')
      if (response.success) {
        return {
          success: true,
          stats: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch stats')
    } catch (error) {
      console.error('Error fetching stats:', error)
      throw error
    }
  }

  async getRecentPosts() {
    try {
      const response = await apiService.get('/dashboard/recent-posts')
      if (response.success) {
        return {
          success: true,
          posts: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch posts')
    } catch (error) {
      console.error('Error fetching posts:', error)
      throw error
    }
  }

  async getCategoryData() {
    try {
      const response = await apiService.get('/dashboard/categories')
      if (response.success) {
        return {
          success: true,
          categories: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch categories')
    } catch (error) {
      console.error('Error fetching categories:', error)
      throw error
    }
  }
}

export const userService = new UserService()
