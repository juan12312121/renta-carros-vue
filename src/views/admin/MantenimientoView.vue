<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { 
  Search, Wrench, Calendar, DollarSign, Plus, Download, 
  Car, Hammer, Trash2, Edit2
} from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const mantenimientos = ref<any[]>([])
const vehiculos = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const activeFilter = ref('todos')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)

const form = ref({
  vehiculo: '',
  tipo_mantenimiento: 'preventivo',
  fecha_mantenimiento: new Date().toISOString().split('T')[0],
  costo: 0,
  fecha_proximo_mantenimiento: '',
  realizado_por: '',
  comentarios: '',
  poner_en_mantenimiento: true
})

async function fetchData() {
  loading.value = true
  error.value = ''
  try {
    const [mantRes, vehRes] = await Promise.all([
      api.get('admin/mantenimientos/'),
      api.get('admin/vehiculos/')
    ])
    const data = mantRes.data
    mantenimientos.value = data.mantenimientos || []
    vehiculos.value = vehRes.data.vehiculos || []
  } catch (e: any) {
    error.value = e.response?.data?.error ?? 'Error al cargar datos de mantenimiento.'
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  isEditing.value = false
  editingId.value = null
  form.value = {
    vehiculo: '',
    tipo_mantenimiento: 'preventivo',
    fecha_mantenimiento: new Date().toISOString().split('T')[0],
    costo: 0,
    fecha_proximo_mantenimiento: '',
    realizado_por: '',
    comentarios: '',
    poner_en_mantenimiento: true
  }
  showModal.value = true
}

function openEditModal(m: any) {
  isEditing.value = true
  editingId.value = m.id
  form.value = {
    vehiculo: m.vehiculo,
    tipo_mantenimiento: m.tipo_mantenimiento,
    fecha_mantenimiento: m.fecha_mantenimiento,
    costo: m.costo,
    fecha_proximo_mantenimiento: m.fecha_proximo_mantenimiento || '',
    realizado_por: m.realizado_por || '',
    comentarios: m.comentarios || '',
    poner_en_mantenimiento: false // No re-activar estado auto en edits
  }
  showModal.value = true
}

async function guardarMantenimiento() {
  error.value = ''
  try {
    if (isEditing.value && editingId.value) {
      await api.patch(`admin/mantenimientos/${editingId.value}/`, form.value)
    } else {
      await api.post('admin/mantenimientos/', form.value)
    }
    showModal.value = false
    fetchData()
  } catch (e: any) {
    error.value = e.response?.data?.error || 'Error al guardar el registro.'
  }
}

async function eliminarRegistro(id: number) {
  if (!confirm('¿Estás seguro de eliminar este registro de mantenimiento?')) return
  try {
    await api.delete(`admin/mantenimientos/${id}/`)
    fetchData()
  } catch (e: any) {
    error.value = 'No se pudo eliminar el registro.'
  }
}

function exportToPDF() {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Historial de Mantenimiento - Rent-A-Car', 14, 20)
  
  const tableData = filteredMantenimientos.value.map(m => [
    m.id,
    m.vehiculo_info,
    m.tipo_mantenimiento.toUpperCase(),
    m.fecha_mantenimiento,
    `$${m.costo}`,
    m.realizado_por || '—'
  ])

  autoTable(doc, {
    startY: 30,
    head: [['ID', 'Vehículo', 'Tipo', 'Fecha', 'Costo', 'Taller/Mecánico']],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] }
  })

  doc.save(`mantenimientos-${new Date().toISOString().split('T')[0]}.pdf`)
}

const filteredMantenimientos = computed(() => {
  let list = mantenimientos.value
  
  if (activeFilter.value !== 'todos') {
    list = list.filter(m => m.tipo_mantenimiento === activeFilter.value)
  }
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(m => 
      m.vehiculo_info.toLowerCase().includes(q) || 
      (m.realizado_por && m.realizado_por.toLowerCase().includes(q))
    )
  }
  
  return list
})

onMounted(fetchData)

const getTipoColor = (tipo: string) => {
  switch (tipo) {
    case 'preventivo': return 'badge-indigo'
    case 'correctivo': return 'badge-rose'
    default: return 'badge-neutral'
  }
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Mantenimiento y Taller</h1>
          <p class="subtitle">Gestiona servicios técnicos y talleres mecánicos</p>
        </div>
        <div class="quick-actions">
          <button class="btn-outline" @click="exportToPDF" :disabled="mantenimientos.length === 0">
            <Download :size="18" /> Reporte PDF
          </button>
          <button class="btn-primary" @click="openCreateModal">
            <Plus :size="18" /> Nuevo Registro
          </button>
        </div>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div class="search-box">
            <Search :size="18" class="search-icon" />
            <input v-model="searchQuery" type="text" placeholder="Buscar por vehículo o taller..." />
          </div>
          <div class="filter-group">
            <button :class="['btn-filter', activeFilter === 'todos' && 'active']" @click="activeFilter = 'todos'">Todos</button>
            <button :class="['btn-filter', activeFilter === 'preventivo' && 'active']" @click="activeFilter = 'preventivo'">Preventivo</button>
            <button :class="['btn-filter', activeFilter === 'correctivo' && 'active']" @click="activeFilter = 'correctivo'">Correctivo</button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando registros...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>Vehículo</th>
                <th>Tipo</th>
                <th>Fecha / Taller</th>
                <th>Costo</th>
                <th>Próximo Mantenimiento</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in filteredMantenimientos" :key="m.id">
                <td>
                  <div class="veh-info">
                    <div class="veh-icon-box">
                      <Car :size="18" />
                    </div>
                    <div>
                      <span class="v-name">{{ m.vehiculo_info }}</span>
                      <span class="v-id">ID: #{{ m.id }}</span>
                    </div>
                  </div>
                </td>
                <td><span :class="['type-badge', getTipoColor(m.tipo_mantenimiento)]">{{ m.tipo_mantenimiento }}</span></td>
                <td>
                  <div class="date-info-box">
                    <span><Calendar :size="14" /> {{ m.fecha_mantenimiento }}</span>
                    <span class="taller"><Hammer :size="12" /> {{ m.realizado_por || 'No especificado' }}</span>
                  </div>
                </td>
                <td><strong class="price-tag">${{ m.costo }}</strong></td>
                <td>
                  <span v-if="m.fecha_proximo_mantenimiento" class="next-m">
                    {{ m.fecha_proximo_mantenimiento }}
                  </span>
                  <span v-else class="text-muted">—</span>
                </td>
                <td class="text-right actions-cell">
                  <button class="action-btn" @click="openEditModal(m)" title="Editar">
                    <Edit2 :size="16" />
                  </button>
                  <button class="action-btn danger" @click="eliminarRegistro(m.id)" title="Eliminar">
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
              <tr v-if="filteredMantenimientos.length === 0 && !loading">
                <td colspan="6" class="empty-row">No hay registros que coincidan con la búsqueda.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal -->
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal-content glass-panel">
          <header class="modal-header">
            <h2>{{ isEditing ? 'Editar Servicio' : 'Registrar Nuevo Servicio' }}</h2>
            <button class="close-btn" @click="showModal = false">&times;</button>
          </header>
          <form class="premium-form" @submit.prevent="guardarMantenimiento">
            <div class="form-group">
              <label>Seleccionar Vehículo</label>
              <select v-model="form.vehiculo" class="premium-select" required :disabled="isEditing">
                <option value="" disabled>Selecciona un vehículo...</option>
                <option v-for="v in vehiculos" :key="v.id" :value="v.id">
                  {{ v.marca }} {{ v.modelo }} - {{ v.placa }}
                </option>
              </select>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Tipo de Mantenimiento</label>
                <select v-model="form.tipo_mantenimiento" class="premium-select">
                  <option value="preventivo">Preventivo</option>
                  <option value="correctivo">Correctivo</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <div class="form-group">
                <label>Costo ($)</label>
                <div class="input-with-icon">
                  <DollarSign :size="16" class="input-icon" />
                  <input v-model="form.costo" type="number" step="0.01" required />
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Fecha de Servicio</label>
                <input v-model="form.fecha_mantenimiento" type="date" required />
              </div>
              <div class="form-group">
                <label>Próxima Cita (Opcional)</label>
                <input v-model="form.fecha_proximo_mantenimiento" type="date" />
              </div>
            </div>

            <div class="form-group">
              <label>Taller / Mecánico Responsable</label>
              <input v-model="form.realizado_por" type="text" placeholder="Nombre completo o nombre del taller" />
            </div>

            <div class="form-group">
              <label>Comentarios / Notas del Trabajo</label>
              <textarea v-model="form.comentarios" rows="3" class="premium-textarea" placeholder="Describe los fallos corregidos..."></textarea>
            </div>

            <div v-if="!isEditing" class="form-check">
              <input v-model="form.poner_en_mantenimiento" type="checkbox" id="check-mant" />
              <label for="check-mant">Poner vehículo en estado "Mantenimiento" automáticamente</label>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-outline" @click="showModal = false">Cancelar</button>
              <button type="submit" class="btn-primary">
                {{ isEditing ? 'Actualizar Registro' : 'Guardar Registro' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.quick-actions { display: flex; gap: 1rem; }
.subtitle { color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem; }
.api-error { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #ef4444; padding: 0.75rem 1rem; border-radius: 10px; margin-bottom: 1rem; font-size: 0.85rem; }

/* Table Section */
.table-toolbar { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid var(--border-color); gap: 1rem; flex-wrap: wrap; }
.search-box { position: relative; flex: 1; min-width: 220px; max-width: 360px; }
.search-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
.search-box input { width: 100%; background: rgba(0, 0, 0, 0.1); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.7rem 1rem 0.7rem 2.8rem; border-radius: 10px; outline: none; transition: border-color 0.2s; }
.search-box input:focus { border-color: var(--accent-primary); }
[data-theme="light"] .search-box input { background: white; }

.filter-group { display: flex; gap: 0.5rem; background: rgba(0, 0, 0, 0.1); padding: 0.25rem; border-radius: 12px; border: 1px solid var(--border-color); }
[data-theme="light"] .filter-group { background: rgba(255, 255, 255, 0.3); }
.btn-filter { background: transparent; border: none; color: var(--text-secondary); padding: 0.4rem 0.9rem; border-radius: 8px; font-weight: 500; cursor: pointer; transition: all 0.2s; }
.btn-filter.active { background: var(--bg-surface); color: var(--text-primary); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); }

.premium-table { width: 100%; border-collapse: collapse; }
.premium-table th { padding: 1rem 1.5rem; text-align: left; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border-color); }
.premium-table td { padding: 1.2rem 1.5rem; border-bottom: 1px solid var(--border-color); }

.veh-info { display: flex; align-items: center; gap: 1rem; }
.veh-icon-box { width: 32px; height: 32px; border-radius: 8px; background: rgba(99, 102, 241, 0.1); color: var(--accent-primary); display: flex; align-items: center; justify-content: center; }
.v-name { display: block; font-weight: 600; color: var(--text-primary); font-size: 0.9rem; }
.v-id { display: block; font-size: 0.75rem; color: var(--text-muted); }

.type-badge { padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; border: 1px solid transparent; }
.badge-indigo { background: rgba(99, 102, 241, 0.1); color: #818cf8; border-color: rgba(99, 102, 241, 0.2); }
.badge-rose { background: rgba(244, 63, 94, 0.1); color: #fb7185; border-color: rgba(244, 63, 94, 0.2); }
.badge-neutral { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border-color: rgba(148, 163, 184, 0.2); }

.date-info-box { display: flex; flex-direction: column; gap: 0.3rem; }
.date-info-box span { display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; color: var(--text-primary); }
.taller { color: var(--text-muted) !important; font-size: 0.75rem !important; }

.price-tag { color: var(--accent-primary); font-size: 1.1rem; }
.next-m { color: #10b981; font-weight: 600; font-size: 0.9rem; }

.actions-cell { display: flex; justify-content: flex-end; gap: 0.5rem; }
.action-btn { width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(255, 255, 255, 0.05); color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.action-btn:hover { background: rgba(255, 255, 255, 0.1); color: var(--text-primary); }
.action-btn.danger:hover { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
.modal-content { width: 95%; max-width: 560px; padding: 2rem; border-radius: 24px; max-height: 90vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.modal-header h2 { font-size: 1.4rem; margin: 0; color: var(--text-primary); }
.close-btn { background: transparent; border: none; font-size: 1.8rem; color: var(--text-muted); cursor: pointer; }

.premium-form { display: flex; flex-direction: column; gap: 1.2rem; }
.form-row { display: flex; gap: 1.2rem; }
.form-group { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
.form-group label { font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); }
.form-group input, .premium-select, .premium-textarea { background: rgba(0, 0, 0, 0.1); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.8rem 1rem; border-radius: 12px; outline: none; transition: border-color 0.2s; }
.form-group input:focus, .premium-select:focus, .premium-textarea:focus { border-color: var(--accent-primary); }
[data-theme="light"] .form-group input, [data-theme="light"] .premium-select, [data-theme="light"] .premium-textarea { background: white; }

.input-with-icon { position: relative; }
.input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
.input-with-icon input { padding-left: 2.5rem !important; width: 100%; box-sizing: border-box; }

.form-check { display: flex; align-items: center; gap: 0.75rem; margin-top: 0.5rem; }
.form-check label { font-size: 0.9rem; color: var(--text-primary); cursor: pointer; }
.form-check input { width: 18px; height: 18px; accent-color: var(--accent-primary); }

.modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color); }

@media (max-width: 600px) {
  .form-row { flex-direction: column; gap: 1.2rem; }
  .stats-grid { grid-template-columns: 1fr; }
}
</style>
