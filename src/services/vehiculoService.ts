import api from '../api/axios'
import type { Vehiculo } from '../models'

export const vehiculoService = {
  // ---- CLIENT ----
  async listarCliente(): Promise<Vehiculo[]> {
    const res = await api.get('cliente/vehiculos/')
    return res.data.vehiculos || res.data
  },

  async obtenerCliente(id: number | string): Promise<Vehiculo> {
    const res = await api.get(`cliente/vehiculos/${id}/`)
    return res.data.vehiculo || res.data
  },

  // ---- ADMIN ----
  async listarAdmin(search?: string): Promise<Vehiculo[]> {
    const res = await api.get('admin/vehiculos/', {
      params: { search: search || undefined },
    })
    return res.data.vehiculos ?? res.data
  },

  async crearAdmin(formData: FormData): Promise<Vehiculo> {
    const res = await api.post('admin/vehiculos/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async actualizarAdmin(id: number, formData: FormData): Promise<Vehiculo> {
    const res = await api.patch(`admin/vehiculos/${id}/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async eliminarAdmin(id: number): Promise<void> {
    await api.delete(`admin/vehiculos/${id}/`)
  },
}
