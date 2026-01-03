// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const PYTHON_API_URL = import.meta.env.VITE_PYTHON_API_URL || 'http://localhost:8000'

// Mock mode - set to true for demo
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || false

class ApiService {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token')
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      }
    }

    try {
      console.log(`API Request: ${config.method || 'GET'} ${url}`, { headers: config.headers, body: config.body })
      const response = await fetch(url, config)
      const data = await response.json()

      console.log(`API Response: ${response.status}`, data)

      if (!response.ok) {
        const errorMessage = data.message || data.error || 'Request failed'
        throw new Error(errorMessage)
      }

      return data
    } catch (error) {
      console.error('API Error:', error)
      throw error
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' })
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    })
  }

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    })
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' })
  }
}

export const apiService = new ApiService()
export const pythonApiService = new ApiService(PYTHON_API_URL)
export { USE_MOCK_DATA }
