import api from '../api/axios'
import type { LoginPayload, LoginResponse, RegistroPayload, Usuario } from '../models'

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const res = await api.post('auth/login/', payload)
    return res.data
  },

  async registro(payload: RegistroPayload): Promise<any> {
    const res = await api.post('auth/registro/cliente/', payload)
    return res.data
  },

  async me(): Promise<Usuario> {
    const res = await api.get('auth/me/')
    return res.data
  },

  async updateMe(payload: Partial<Usuario>): Promise<Usuario> {
    const res = await api.patch('auth/me/', payload)
    return res.data
  },

  /** Guarda tokens y rol en localStorage */
  saveSession(data: LoginResponse) {
    localStorage.setItem('rentacarros-token', data.access)
    localStorage.setItem('rentacarros-refresh', data.refresh)
    localStorage.setItem('rentacarros-role', data.role)
  },

  /** Limpia la sesión */
  clearSession() {
    localStorage.removeItem('rentacarros-token')
    localStorage.removeItem('rentacarros-refresh')
    localStorage.removeItem('rentacarros-role')
  },

  getToken(): string | null {
    return localStorage.getItem('rentacarros-token')
  },

  getRole(): string | null {
    return localStorage.getItem('rentacarros-role')
  },
}
