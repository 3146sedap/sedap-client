import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  api,
  clearStoredSession,
  getStoredToken,
  setStoredSession,
} from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()))

  const refreshMe = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null)
      setLoading(false)
      return null
    }
    setLoading(true)
    try {
      const me = await api.get('/auth/me')
      setUser(me)
      return me
    } catch {
      clearStoredSession()
      setToken(null)
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!getStoredToken()) return undefined

    api
      .get('/auth/me')
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {
        clearStoredSession()
        if (active) {
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await api.post('/auth/login', { email, password })
    setStoredSession(result.token, result.user)
    setToken(result.token)
    setUser(result.user)
    return result.user
  }, [])

  const register = useCallback(async (payload) => {
    const result = await api.post('/auth/register', payload)
    if (result?.token && result?.user) {
      setStoredSession(result.token, result.user)
      setToken(result.token)
      setUser(result.user)
    }
    return result
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth AuthProvider ichida ishlatilishi kerak')
  return ctx
}
