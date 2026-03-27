<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, MapPin, Download, UserPlus, User, Loader2 } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const reservas = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const activeFilter = ref('todos')

// Driver Assignment
const showAssignModal = ref(false)
const selectedRental = ref<any>(null)
const drivers = ref<any[]>([])
const loadingDrivers = ref(false)

const estadosFiltro: Record<string, string | undefined> = {
  todos: undefined, activas: 'en_curso', confirmadas: 'confirmada', historial: 'completada'
}

async function fetchReservas() {
  loading.value = true
  error.value = ''
  try {
    const params: any = {}
    const estado = estadosFiltro[activeFilter.value]
    if (estado) params.estado = estado
    const res = await api.get('admin/rentales/', { params })
    reservas.value = res.data.rentales ?? res.data
  } catch (e: any) {
    error.value = e.response?.data?.error ?? 'Error al cargar reservas.'
  } finally {
    loading.value = false
  }
}

async function fetchDrivers() {
  loadingDrivers.value = true
  try {
    const res = await api.get('admin/usuarios/?role=chofer&verificado=true')
    drivers.value = res.data.usuarios ?? res.data
  } catch (e) {
    console.error('Error fetching drivers:', e)
  } finally {
    loadingDrivers.value = false
  }
}

function openAssignModal(rental: any) {
  selectedRental.value = rental
  showAssignModal.value = true
  if (drivers.value.length === 0) fetchDrivers()
}

async function assignDriver(choferId: number) {
  if (!selectedRental.value) return
  loading.value = true
  try {
    await api.post(`admin/rentales/${selectedRental.value.id}/asignar-chofer/`, { chofer_id: choferId })
    showAssignModal.value = false
    await fetchReservas()
  } catch (e: any) {
    error.value = e.response?.data?.error ?? 'Error al asignar chófer.'
  } finally {
    loading.value = false
  }
}

function setFilter(f: string) {
  activeFilter.value = f
  fetchReservas()
}

onMounted(fetchReservas)

const getStatusBadge = (estado: string) => {
  switch (estado) {
    case 'completada': return 'status-success'
    case 'en_curso': return 'status-info'
    case 'confirmada': return 'status-info'
    case 'pendiente': return 'status-warning'
    case 'cancelada': return 'status-danger'
    default: return 'status-neutral'
  }
}

const estadoLabel: Record<string, string> = {
  en_curso: 'Activa', confirmada: 'Confirmada', pendiente: 'Pendiente',
  completada: 'Completada', cancelada: 'Cancelada'
}

function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  // Handle ISO strings with possible time/timezone info
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function exportToPDF() {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Reporte de Reservas - Rent-A-Car', 14, 20)
  
  doc.setFontSize(10)
  doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 28)

  const tableData = reservas.value.map(r => [
    `#${r.id}`,
    r.cliente_nombre ?? r.cliente?.nombre_completo,
    r.vehiculo_info ?? (r.vehiculo?.marca + ' ' + r.vehiculo?.modelo),
    `${formatDate(r.fecha_inicio)} al ${formatDate(r.fecha_fin)}`,
    estadoLabel[r.estado] ?? r.estado,
    `$${Number(r.costo_total ?? 0).toFixed(2)}`
  ])

  autoTable(doc, {
    startY: 35,
    head: [['ID', 'Cliente', 'Vehículo', 'Periodo', 'Estado', 'Total']],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] }
  })

  doc.save(`reporte-reservas-${new Date().toISOString().split('T')[0]}.pdf`)
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Control de Reservas</h1>
          <p class="subtitle">Monitorea los alquileres históricos y en curso</p>
        </div>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div style="display:flex; justify-content:space-between; align-items:center; width:100%">
            <div class="filter-group">
              <button :class="['btn-filter', activeFilter === 'todos' && 'active']" @click="setFilter('todos')">Todos</button>
              <button :class="['btn-filter', activeFilter === 'activas' && 'active']" @click="setFilter('activas')">En Curso</button>
              <button :class="['btn-filter', activeFilter === 'confirmadas' && 'active']" @click="setFilter('confirmadas')">Confirmadas</button>
              <button :class="['btn-filter', activeFilter === 'historial' && 'active']" @click="setFilter('historial')">Historial</button>
            </div>
            <button class="btn-outline" @click="exportToPDF" :disabled="reservas.length === 0">
              <Download :size="18" style="margin-right:0.5rem" /> Exportar PDF
            </button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando reservas...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente / Vehículo</th>
                <th>Chófer</th>
                <th>Ruta</th>
                <th>Fechas</th>
                <th>Estado</th>
                <th class="text-right">Total</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in reservas" :key="r.id">
                <td class="mono">#{{ r.id }}</td>
                <td>
                  <div class="op-info">
                    <span class="op-client">{{ r.cliente_nombre ?? r.cliente?.nombre_completo }}</span>
                    <span class="op-vehicle">{{ r.vehiculo_info ?? (r.vehiculo?.marca + ' ' + r.vehiculo?.modelo) }}</span>
                  </div>
                </td>
                <td>
                  <div v-if="r.chofer_nombre || r.chofer" class="driver-info">
                    <User :size="14" /> {{ r.chofer_nombre || (r.chofer?.nombre + ' ' + r.chofer?.apellido) }}
                  </div>
                  <span v-else class="text-muted" style="font-size:0.8rem">Sin asignar</span>
                </td>
                <td>
                  <div class="route-info">
                    <span><MapPin :size="12" class="text-indigo" /> {{ r.lugar_recogida || '—' }}</span>
                    <span><MapPin :size="12" class="text-violet" /> {{ r.lugar_entrega || '—' }}</span>
                  </div>
                </td>
                <td>
                  <div class="date-info">
                    <span>{{ formatDate(r.fecha_inicio) }}</span>
                    <span class="arrow">→</span>
                    <span>{{ formatDate(r.fecha_fin) }}</span>
                  </div>
                </td>
                <td>
                  <span :class="['status-badge', getStatusBadge(r.estado)]">
                    {{ estadoLabel[r.estado] ?? r.estado }}
                  </span>
                </td>
                <td class="text-right price-col">
                  <strong>${{ Number(r.costo_total ?? 0).toFixed(2) }}</strong>
                </td>
                <td class="text-right">
                  <button v-if="!r.chofer && (r.estado === 'pendiente' || r.estado === 'confirmada')" 
                          class="action-btn-sm" 
                          title="Asignar Chófer"
                          @click="openAssignModal(r)">
                    <UserPlus :size="16" />
                  </button>
                </td>
              </tr>
              <tr v-if="reservas.length === 0 && !loading">
                <td colspan="6" class="empty-row">No hay reservas en esta categoría.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <!-- Assign Driver Modal -->
      <div v-if="showAssignModal" class="modal-overlay" @click.self="showAssignModal = false">
        <div class="modal-content glass-panel" style="max-width: 500px">
          <header class="modal-header">
            <h2>Asignar Chófer a Reserva #{{ selectedRental?.id }}</h2>
            <button class="close-btn" @click="showAssignModal = false">×</button>
          </header>
          
          <div class="modal-body">
            <div v-if="loadingDrivers" class="loading-drivers">
              <Loader2 :size="24" class="spin" />
              <span>Buscando chóferes verificados...</span>
            </div>
            
            <div v-else class="drivers-list">
              <div v-for="d in drivers" :key="d.id" class="driver-card" @click="assignDriver(d.id)">
                <div class="driver-avatar"><User :size="20" /></div>
                <div class="driver-details">
                  <span class="driver-name">{{ d.nombre_completo || (d.nombre + ' ' + d.apellido) }}</span>
                  <span class="driver-email">{{ d.email }}</span>
                </div>
                <UserPlus :size="18" class="assign-icon" />
              </div>
              <div v-if="drivers.length === 0" class="empty-drivers">
                No hay chóferes verificados disponibles.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
.subtitle { color:var(--text-secondary); font-size:0.875rem; margin-top:0.25rem; }
.api-error { background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); color:#ef4444; padding:0.75rem 1rem; border-radius:10px; margin-bottom:1rem; font-size:0.85rem; }
.loading-state, .empty-row { padding:3rem; text-align:center; color:var(--text-muted); }
.table-container { display:flex; flex-direction:column; overflow:hidden; }
.table-toolbar { padding:1.5rem; border-bottom:1px solid var(--border-color); }
.filter-group { display:flex; gap:0.5rem; background:rgba(0,0,0,0.1); padding:0.25rem; border-radius:12px; border:1px solid var(--border-color); width:fit-content; }
[data-theme="light"] .filter-group { background:rgba(255,255,255,0.3); }
.btn-filter { background:transparent; border:none; color:var(--text-secondary); padding:0.4rem 1rem; border-radius:8px; font-weight:500; cursor:pointer; transition:all 0.2s; }
.btn-filter.active { background:var(--bg-surface); color:var(--text-primary); }
.table-wrapper { overflow-x:auto; }
.premium-table { width:100%; border-collapse:collapse; text-align:left; }
.premium-table th { padding:1rem 1.5rem; color:var(--text-muted); font-weight:600; font-size:0.75rem; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid var(--border-color); }
.premium-table td { padding:1rem 1.5rem; vertical-align:middle; border-bottom:1px solid rgba(255,255,255,0.03); }
[data-theme="light"] .premium-table td { border-bottom:1px solid rgba(0,0,0,0.04); }
.premium-table tbody tr:hover td { background:rgba(99,102,241,0.03); }
.mono { font-family:monospace; color:var(--text-muted); }
.op-info { display:flex; flex-direction:column; }
.op-client { font-weight:600; color:var(--text-primary); }
.op-vehicle { font-size:0.8rem; color:var(--text-secondary); }
.route-info { display:flex; flex-direction:column; gap:0.2rem; font-size:0.82rem; color:var(--text-secondary); }
.route-info span { display:flex; align-items:center; gap:0.4rem; }
.text-indigo { color:var(--accent-primary); }
.text-violet { color:var(--accent-secondary); }
.date-info { display:flex; align-items:center; gap:0.4rem; font-size:0.82rem; font-family:monospace; color:var(--text-primary); }
.arrow { color:var(--text-muted); }
.price-col strong { color:var(--text-primary); font-size:1.1rem; }

/* Modal & Assignment Styles */
.modal-overlay { position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.7); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(4px); }
.modal-content { width:90%; padding:2rem; border-radius:20px; animation:modalIn 0.3s ease-out; }
@keyframes modalIn { from { transform:scale(0.9); opacity:0; } to { transform:scale(1); opacity:1; } }
.modal-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; }
.modal-header h2 { font-size:1.25rem; margin:0; color:var(--text-primary); }
.close-btn { background:transparent; border:none; color:var(--text-muted); font-size:1.5rem; cursor:pointer; }

.loading-drivers, .empty-drivers { padding:2rem; text-align:center; color:var(--text-muted); display:flex; flex-direction:column; align-items:center; gap:1rem; }
.drivers-list { display:flex; flex-direction:column; gap:0.75rem; max-height:400px; overflow-y:auto; padding-right:0.5rem; }
.driver-card { display:flex; align-items:center; gap:1rem; padding:1rem; border:1px solid var(--border-color); border-radius:12px; cursor:pointer; transition:all 0.2s; }
.driver-card:hover { background:rgba(99,102,241,0.1); border-color:var(--accent-primary); transform:translateX(5px); }
.driver-avatar { width:40px; height:40px; border-radius:10px; background:var(--bg-surface); display:flex; align-items:center; justify-content:center; color:var(--accent-primary); }
.driver-details { display:flex; flex-direction:column; flex:1; }
.driver-name { font-weight:600; color:var(--text-primary); }
.driver-email { font-size:0.8rem; color:var(--text-secondary); }
.assign-icon { color:var(--text-muted); transition:color 0.2s; }
.driver-card:hover .assign-icon { color:var(--accent-primary); }

.action-btn-sm { background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); color:var(--accent-primary); width:32px; height:32px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s; }
.action-btn-sm:hover { background:var(--accent-primary); color:white; transform:scale(1.1); }
.driver-info { display:flex; align-items:center; gap:0.4rem; font-size:0.85rem; color:var(--accent-primary); font-weight:500; }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
</style>
