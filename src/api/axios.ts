import axios from 'axios'

const api = axios.create({
  baseURL: 'https://renta-carros-back-django.onrender.com/api/',
  timeout: 60000, // Extended for Render cold starts
  headers: { 'Content-Type': 'application/json' }
})

/**
 * Checks if a JWT token is expired by decoding its payload.
 */
export function isTokenExpired(token: string | null): boolean {
  if (!token) return true
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true
    
    // Decode base64 payload
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    const now = Math.floor(Date.now() / 1000)
    
    // Buffer of 10 seconds to avoid edge cases
    return payload.exp ? payload.exp < (now + 10) : true
  } catch (err) {
    console.error('[AUTH] Failed to decode token:', err)
    return true
  }
}

export function forceLogout() {
  console.warn('[AUTH] Session invalidated. Redirecting to login...')
  localStorage.removeItem('rentacarros-token')
  localStorage.removeItem('rentacarros-refresh')
  localStorage.removeItem('rentacarros-role')
  
  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

// Interceptor logic variables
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

// Attach token automatically to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('rentacarros-token')
  
  if (token && isTokenExpired(token)) {
    console.log('[AUTH] Token expired in request interceptor.')
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config

    // Skip refresh logic for auth endpoints, retried requests, or non-401 errors
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes('auth/login') ||
      originalRequest.url?.includes('auth/token/refresh') ||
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
      const res = await axios.post('https://renta-carros-back-django.onrender.com/api/auth/token/refresh/', {
        refresh: refreshToken
      })
      const { access, refresh } = res.data
      localStorage.setItem('rentacarros-token', access)
      if (refresh) {
        localStorage.setItem('rentacarros-refresh', refresh)
      }
      
      originalRequest.headers.Authorization = `Bearer ${access}`
      processQueue(null, access)
      isRefreshing = false // Reset before returning the new request
      return api(originalRequest)
    } catch (refreshError: any) {
      processQueue(refreshError, null)
      isRefreshing = false
      
      const status = refreshError.response?.status
      if (status === 401 || status === 403 || status === 400) {
        forceLogout()
      }
      return Promise.reject(refreshError)
    }
  }
)

export default api

