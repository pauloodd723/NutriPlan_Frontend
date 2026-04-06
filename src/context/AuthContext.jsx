import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nutriplan_user')
    return saved ? JSON.parse(saved) : null
  })
  const [token, setToken] = useState(() => localStorage.getItem('nutriplan_token') || null)

  // Este useEffect asegura que al recargar la página el header ya esté puesto
  useEffect(() => {
    const savedToken = localStorage.getItem('nutriplan_token')
    if (savedToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
    }
  }, [])

  const login = async (username, password) => {
    const form = new FormData()
    form.append('username', username)
    form.append('password', password)
    const res = await api.post('/auth/login', form)
    const { access_token, rol, username: uname, user_id } = res.data
    const userData = { id: user_id, username: uname, rol }

    // Primero poner el header, LUEGO actualizar estado
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
    localStorage.setItem('nutriplan_token', access_token)
    localStorage.setItem('nutriplan_user', JSON.stringify(userData))

    setToken(access_token)
    setUser(userData)

    return userData
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('nutriplan_token')
    localStorage.removeItem('nutriplan_user')
    delete api.defaults.headers.common['Authorization']
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}