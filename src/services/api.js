import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nutriplan_token')
  console.log('📤 PETICIÓN:', config.url, '| TOKEN:', token ? token.slice(0, 20) + '...' : 'NO HAY TOKEN')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

api.interceptors.response.use(
  res => res,
  err => {
    console.log('📥 ERROR RESPUESTA:', err.config?.url, err.response?.status)
    if (err.response?.status === 401) {
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('nutriplan_token')
        localStorage.removeItem('nutriplan_user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api