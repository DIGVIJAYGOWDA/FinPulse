import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finpulse_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const register = (payload) => api.post('/auth/register', payload)
export const login = (payload) => api.post('/auth/login', payload)
export const getTransactions = () => api.get('/transactions')
export const createTransaction = (payload) => api.post('/transactions', payload)

export default api
