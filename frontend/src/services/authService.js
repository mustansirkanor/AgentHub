import { apiService } from './api'

class AuthService {
  async login(credentials) {
    try {
      console.log('AuthService.login called with:', credentials)
      const response = await apiService.post('/auth/login', credentials)
      if (response.success) {
        localStorage.setItem('token', response.token)
        return {
          success: true,
          token: response.token,
          user: response.user
        }
      }
      throw new Error(response.message || 'Login failed')
    } catch (error) {
      console.error('Login error in authService:', error)
      throw new Error(error.message || 'Login failed')
    }
  }

  async register(userData) {
    try {
      console.log('AuthService.register called with:', userData)
      const response = await apiService.post('/auth/register', userData)
      console.log('Register response:', response)
      if (response.success) {
        localStorage.setItem('token', response.token)
        return {
          success: true,
          token: response.token,
          user: response.user
        }
      }
      throw new Error(response.message || 'Registration failed')
    } catch (error) {
      console.error('Register error in authService:', error)
      throw new Error(error.message || 'Registration failed')
    }
  }

  async getCurrentUser() {
    try {
      const response = await apiService.get('/auth/me')
      if (response.success) {
        return response.data
      }
      throw new Error(response.message || 'Failed to fetch user')
    } catch (error) {
      localStorage.removeItem('token')
      throw error
    }
  }

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  getToken() {
    return localStorage.getItem('token')
  }
}

export const authService = new AuthService()
export default authService
