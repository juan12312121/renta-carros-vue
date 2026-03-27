import api from '../api/axios'
import type { Renta, PagoPayload, Documento, Ticket, Factura, Promocion } from '../models'

export const rentaService = {
  async listarCliente(): Promise<Renta[]> {
    const res = await api.get('cliente/rentales/')
    return res.data.rentales || res.data
  },

  async crear(payload: any): Promise<Renta> {
    const res = await api.post('cliente/rentales/crear/', payload)
    return res.data
  },

  // Admin
  async listarAdmin(params?: Record<string, any>): Promise<Renta[]> {
    const res = await api.get('admin/rentales/', { params })
    return res.data.rentales ?? res.data
  },

  async asignarChofer(rentaId: number, choferId: number): Promise<any> {
    const res = await api.post(`admin/rentales/${rentaId}/asignar-chofer/`, { chofer_id: choferId })
    return res.data
  },
}

export const pagoService = {
  async pagar(payload: PagoPayload): Promise<any> {
    const res = await api.post('cliente/pagos/', payload)
    return res.data
  },

  async listarAdmin(params?: Record<string, any>): Promise<any[]> {
    const res = await api.get('admin/pagos/', { params })
    return res.data.pagos ?? res.data
  },
}

export const documentoService = {
  async listarCliente(): Promise<Documento[]> {
    const res = await api.get('cliente/documentos/')
    return res.data.documentos || res.data
  },

  async subirCliente(formData: FormData): Promise<Documento> {
    const res = await api.post('cliente/documentos/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async listarAdmin(verificado?: string): Promise<Documento[]> {
    const res = await api.get(`admin/documentos/?verificado=${verificado}`)
    return res.data.documentos ?? res.data
  },

  async verificar(id: number, verificado: boolean): Promise<any> {
    const res = await api.post(`admin/documentos/${id}/verificar/`, { verificado })
    return res.data
  },
}

export const ticketService = {
  async crearCliente(payload: any): Promise<Ticket> {
    const res = await api.post('cliente/tickets/', payload)
    return res.data
  },

  async listarAdmin(): Promise<Ticket[]> {
    const res = await api.get('admin/tickets/')
    return res.data.tickets ?? res.data
  },

  async actualizarAdmin(id: number | string, payload: any): Promise<Ticket> {
    const res = await api.patch(`admin/tickets/${id}/`, payload)
    return res.data
  },
}

export const facturaService = {
  async listarCliente(): Promise<Factura[]> {
    const res = await api.get('cliente/facturas/')
    return res.data.facturas ?? res.data
  },
}

export const promocionService = {
  async listarCliente(): Promise<Promocion[]> {
    const res = await api.get('cliente/promociones/')
    return res.data.promociones ?? res.data
  },

  async listarAdmin(): Promise<Promocion[]> {
    const res = await api.get('admin/promociones/')
    return res.data.promociones ?? res.data
  },

  async crearAdmin(payload: any): Promise<Promocion> {
    const res = await api.post('admin/promociones/', payload)
    return res.data
  },

  async eliminarAdmin(id: number): Promise<void> {
    await api.delete(`admin/promociones/${id}/`)
  },
}

export const adminService = {
  async dashboard(): Promise<any> {
    const res = await api.get('admin/dashboard/')
    return res.data
  },

  async listarUsuarios(params?: Record<string, any>): Promise<any[]> {
    const res = await api.get('admin/usuarios/', { params })
    return res.data.usuarios ?? res.data
  },

  async crearUsuario(payload: any): Promise<any> {
    const res = await api.post('admin/usuarios/', payload)
    return res.data
  },

  async actualizarUsuario(id: number, payload: any): Promise<any> {
    const res = await api.patch(`admin/usuarios/${id}/`, payload)
    return res.data
  },

  async listarMantenimientos(): Promise<any[]> {
    const res = await api.get('admin/mantenimientos/')
    return res.data.mantenimientos ?? res.data
  },

  async crearMantenimiento(payload: any): Promise<any> {
    const res = await api.post('admin/mantenimientos/', payload)
    return res.data
  },

  async actualizarMantenimiento(id: number, payload: any): Promise<any> {
    const res = await api.patch(`admin/mantenimientos/${id}/`, payload)
    return res.data
  },

  async eliminarMantenimiento(id: number): Promise<void> {
    await api.delete(`admin/mantenimientos/${id}/`)
  },

  async enviarNotificacion(payload: any): Promise<any> {
    const res = await api.post('admin/notificaciones/enviar/', payload)
    return res.data
  },

  async auditoria(tabla?: string): Promise<any[]> {
    const res = await api.get(`admin/auditoria/?tabla=${tabla}`)
    return res.data.logs ?? res.data
  },
}
