import { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const stored = localStorage.getItem('user')
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
      } catch (e) {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    } else {
      // Keep auth storage consistent to avoid "logged-in UI" without JWT.
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    try {
      console.log('Attempting login with:', { username })
      const res = await authApi.login({ username, password })
      console.log('Login response:', res.data)
      const { token, ...userData } = res.data
      if (!token) {
        toast.error('Login failed: token missing in response')
        return false
      }
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      toast.success('Welcome back!')
      return true
    } catch (err) {
      console.error('Login error:', err)
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      })
      toast.error(err.response?.data?.message || err.message || 'Login failed')
      return false
    }
  }

  const register = async (username, email, password, fullName) => {
    try {
      console.log('Attempting registration with:', { username, email, fullName })
      const res = await authApi.register({ username, email, password, fullName })
      console.log('Register response:', res.data)
      const { token, ...userData } = res.data
      if (!token) {
        toast.error('Registration failed: token missing in response')
        return false
      }
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      toast.success('Account created!')
      return true
    } catch (err) {
      console.error('Register error:', err)
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      })
      toast.error(err.response?.data?.message || err.message || 'Registration failed')
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    toast.success('Logged out')
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
