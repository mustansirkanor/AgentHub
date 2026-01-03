import { createContext, useState, useEffect } from 'react'
import {authService} from '../services/authService' // Changed from { authService } to default import

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    const initUser = async () => {
      if (token) {
        try {
          // Get current user data
          const userData = await authService.getCurrentUser()
          // Map _id to id for consistency
          const mappedUser = {
            ...userData,
            id: userData.id || userData._id
          }
          setUser(mappedUser)
        } catch (error) {
          console.error('Error loading user:', error)
          localStorage.removeItem('token')
          setToken(null)
        } finally {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    }

    initUser()
  }, [token])

const register = async (userData) => {
  console.log('🟡 AuthContext.register called with:', userData)
  try {
    setLoading(true)
    
    const response = await authService.register(userData)
    console.log('🟡 AuthContext.register response:', response)
    
    if (response.success) {
      const mappedUser = {
        ...response.user,
        id: response.user.id || response.user._id
      }
      setUser(mappedUser)
      setToken(response.token)
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(mappedUser))
    }
    
    return response
  } catch (error) {
    console.error('❌ AuthContext.register error:', error)
    throw error
  } finally {
    setLoading(false)
  }
}


  const login = async (email, password) => {
    try {
      setLoading(true)
      
      const response = await authService.login({ email, password })
      
      if (response.success) {
        // Map _id to id for frontend consistency
        const mappedUser = {
          ...response.user,
          id: response.user.id || response.user._id
        }
        setUser(mappedUser)
        setToken(response.token)
        localStorage.setItem('token', response.token)
        localStorage.setItem('user', JSON.stringify(mappedUser))
      }
      
      return response
    } catch (error) {
      console.error('❌ Login error:', error)
      throw new Error(error.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    authService.logout()
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const refreshUser = async () => {
    try {
      const userData = await authService.getCurrentUser()
      setUser(userData)
      return userData
    } catch (err) {
      return null
    }
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    refreshUser,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
