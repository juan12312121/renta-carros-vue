import axios from 'axios'

const api = axios.create({
  baseURL: 'https://renta-carros-back-django.onrender.com/api/',
  headers: { 'Content-Type': 'application/json' }
})

// Attach token automatically to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('rentacarros-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-refresh token on 401 to keep session alive
let isRefreshing = false
let failedQueue: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = []

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  failedQueue = []
}

function forceLogout() {
  localStorage.removeItem('rentacarros-token')
  localStorage.removeItem('rentacarros-refresh')
  localStorage.removeItem('rentacarros-role')
  // Use soft redirect instead of hard reload to avoid losing app state
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config

    // Skip refresh logic for auth endpoints, retried requests, or non-401 errors
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes('auth/login') ||
      originalRequest.url?.includes('auth/refresh') ||
      originalRequest.url?.includes('auth/register')
    ) {
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem('rentacarros-refresh')
    if (!refreshToken) {
      // No refresh token available — logout only if on a protected page
      forceLogout()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      // Queue this request until the refresh completes
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      }).then(token => {
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const res = await axios.post('https://renta-carros-back-django.onrender.com/api/auth/refresh/', {
        refresh: refreshToken
      })
      const { access, refresh } = res.data
      localStorage.setItem('rentacarros-token', access)
      if (refresh) {
        localStorage.setItem('rentacarros-refresh', refresh)
      }
      originalRequest.headers.Authorization = `Bearer ${access}`
      processQueue(null, access)
      return api(originalRequest)
    } catch (refreshError: any) {
      processQueue(refreshError, null)
      // Only force logout if the refresh actually returned 401 (token truly expired)
      // Don't logout on network errors (Render cold start, timeout, etc.)
      if (refreshError.response?.status === 401 || refreshError.response?.status === 400) {
        forceLogout()
      }
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)

export default api

