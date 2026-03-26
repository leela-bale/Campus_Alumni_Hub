// Minimal Axios wrapper with JWT support and sensible defaults
import axios from 'axios'

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api'

const instance = axios.create({
  baseURL,
  timeout: 8000
})

let tokenValue = null

instance.interceptors.request.use((config) => {
  if (tokenValue) {
    config.headers.Authorization = `Bearer ${tokenValue}`
  }
  return config
})

export const api = {
  setToken: (t) => { tokenValue = t },
  get: (url, params, config) => instance.get(url, { params, ...(config || {}) }),
  post: (url, data, config) => instance.post(url, data, config),
  put: (url, data, config) => instance.put(url, data, config),
  delete: (url, config) => instance.delete(url, config)
}
