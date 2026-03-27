// ============= VEHICULO =============
export interface Vehiculo {
  id: number
  uuid?: string
  marca: string
  modelo: string
  ano: number
  placa: string
  color?: string
  transmision: 'automatica' | 'manual'
  tipo_combustible: 'gasolina' | 'diesel' | 'electrico' | 'hibrido'
  numero_asientos: number
  kilometraje_actual?: number
  tarifa_diaria: number
  es_premium?: boolean
  estado: 'disponible' | 'ocupado' | 'mantenimiento' | 'reservado'
  estado_display?: string
  categoria?: string
  foto_principal?: string
  promocion?: boolean
  propietario?: number | { id: number; nombre: string }
  propietario_nombre?: string
}

export interface VehiculoForm {
  marca: string
  modelo: string
  ano: number
  placa: string
  tarifa_diaria: string
  color: string
  transmision: string
  tipo_combustible: string
  numero_asientos: number
  kilometraje_actual: number
  estado: string
  propietario: string
  foto_principal: File | null
}

// ============= USUARIO =============
export interface Usuario {
  id: number
  email: string
  nombre: string
  apellido: string
  role: 'admin' | 'cliente' | 'chofer'
  telefono?: string
  numero_identidad?: string
  tipo_identidad?: string
  numero_licencia_conducir?: string
  vencimiento_licencia?: string
  verificado?: boolean
  nivel_display?: string
}

// ============= RENTA =============
export interface Renta {
  id: number
  vehiculo: number
  vehiculo_marca?: string
  vehiculo_modelo?: string
  vehiculo_foto?: string
  fecha_inicio: string
  fecha_fin: string
  costo_total: number
  estado: 'pendiente' | 'confirmado' | 'en_progreso' | 'completado' | 'cancelado'
  estado_display?: string
  chofer?: number
  chofer_nombre?: string
  cliente_nombre?: string
  lugar_recogida?: string
  lugar_devolucion?: string
}

// ============= PROMOCION =============
export interface Promocion {
  id: number
  titulo: string
  descripcion: string
  porcentaje_descuento: number
  fecha_inicio: string
  fecha_fin: string
  activa: boolean
  vehiculos?: number[]
}

// ============= DOCUMENTO =============
export interface Documento {
  id: number
  tipo_documento: string
  nombre_documento: string
  url_archivo?: string
  verificado: boolean
  fecha_subida?: string
}

// ============= TICKET =============
export interface Ticket {
  id: string | number
  titulo: string
  descripcion?: string
  estado: 'abierto' | 'en_proceso' | 'cerrado'
  categoria?: string
  renta?: number | string
  creado_en?: string
}

// ============= FACTURA =============
export interface Factura {
  id: number
  renta?: number
  monto: number
  fecha: string
  estado: string
  metodo_pago?: string
}

// ============= PAGO =============
export interface PagoPayload {
  renta: number
  monto: number
  metodo_pago: string
}

// ============= MANTENIMIENTO =============
export interface Mantenimiento {
  id: number
  vehiculo: number
  vehiculo_nombre?: string
  tipo: string
  descripcion: string
  costo: number
  fecha_inicio: string
  fecha_fin?: string
  estado: string
}

// ============= AUTH =============
export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse {
  access: string
  refresh: string
  role: string
}

export interface RegistroPayload {
  nombre: string
  apellido: string
  email: string
  telefono: string
  password: string
}
