import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('sg_token')
    const stored = localStorage.getItem('sg_user')
    if (token && stored) {
      try { setUser(JSON.parse(stored)) } catch {}
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password })
    localStorage.setItem('sg_token', res.data.access_token)
    localStorage.setItem('sg_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data
  }

  const adminLogin = async (email, password) => {
    const res = await authAPI.adminLogin({ email, password })
    localStorage.setItem('sg_token', res.data.access_token)
    localStorage.setItem('sg_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data
  }

  const register = async (data) => {
    const res = await authAPI.register(data)
    localStorage.setItem('sg_token', res.data.access_token)
    localStorage.setItem('sg_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('sg_token')
    localStorage.removeItem('sg_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, adminLogin, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
