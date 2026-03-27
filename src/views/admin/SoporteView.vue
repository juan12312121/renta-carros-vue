<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, MessageSquare, AlertCircle, Clock, CheckCircle, User, Filter, Download } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const tickets = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const activeFilter = ref('todos') // todos, abierto, en_progreso, cerrado
const showModal = ref(false)
const selectedTicket = ref<any>(null)

const editForm = ref({
  estado: '',
  prioridad: '',
  notas_internas: ''
})

async function fetchTickets() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('admin/tickets/')
    tickets.value = res.data.tickets ?? res.data
  } catch (e: any) {
    error.value = 'Error al cargar los tickets de soporte.'
  } finally {
    loading.value = false
  }
}

function openEdit(ticket: any) {
  selectedTicket.value = ticket
  editForm.value = {
    estado: ticket.estado,
    prioridad: ticket.prioridad,
    notas_internas: ticket.notas_internas || ''
  }
  showModal.value = true
}

async function updateTicket() {
  if (!selectedTicket.value) return
  loading.value = true
  try {
    await api.patch(`admin/tickets/${selectedTicket.value.id}/`, editForm.value)
    showModal.value = false
    fetchTickets()
  } catch (e: any) {
    error.value = 'Error al actualizar el ticket.'
  } finally {
    loading.value = false
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'abierto': return 'badge-rose'
    case 'en_progreso': return 'badge-violet'
    case 'cerrado': return 'badge-neutral'
    default: return 'badge-indigo'
  }
}

const getPriorityColor = (prio: string) => {
  switch (prio) {
    case 'urgente': return '#ef4444'
    case 'alta': return '#f59e0b'
    default: return '#10b981'
  }
}

function exportPDF() {
  const doc = new jsPDF()
  doc.text('Reporte de Tickets de Soporte', 14, 20)
  autoTable(doc, {
    startY: 30,
    head: [['ID', 'Usuario', 'Título', 'Estado', 'Prioridad', 'Fecha']],
    body: tickets.value.map(t => [t.id, t.usuario_nombre, t.titulo, t.estado, t.prioridad, t.creado_en]),
    headStyles: { fillColor: [79, 70, 229] }
  })
  doc.save('tickets-soporte.pdf')
}

onMounted(fetchTickets)
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Soporte Técnico</h1>
          <p class="subtitle">Gestiona las incidencias y solicitudes de los usuarios</p>
        </div>
        <button class="btn-outline" @click="exportPDF" :disabled="tickets.length === 0">
          <Download :size="18" style="margin-right:0.5rem" /> Exportar Lista
        </button>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div class="search-box">
            <Search :size="18" class="search-icon" />
            <input v-model="searchQuery" type="text" placeholder="Buscar por título o usuario..." />
          </div>
          <div class="filter-group">
            <button :class="['btn-filter', activeFilter === 'todos' && 'active']" @click="activeFilter = 'todos'">Todos</button>
            <button :class="['btn-filter', activeFilter === 'abierto' && 'active']" @click="activeFilter = 'abierto'">Abiertos</button>
            <button :class="['btn-filter', activeFilter === 'en_progreso' && 'active']" @click="activeFilter = 'en_progreso'">En Progreso</button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando tickets...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>ID / Usuario</th>
                <th>Asunto / Categoría</th>
                <th>Estado</th>
                <th>Prioridad</th>
                <th>Fecha</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in tickets" :key="t.id">
                <td>
                  <div class="user-cell">
                    <span class="t-id">#{{ t.id }}</span>
                    <span class="u-name">{{ t.usuario_nombre }}</span>
                  </div>
                </td>
                <td>
                  <div class="subject-cell">
                    <span class="t-title">{{ t.titulo }}</span>
                    <span class="t-cat">{{ t.categoria }}</span>
                  </div>
                </td>
                <td><span :class="['type-badge', getStatusBadge(t.estado)]">{{ t.estado_display }}</span></td>
                <td>
                  <div class="prio-cell" :style="{ color: getPriorityColor(t.prioridad) }">
                    <AlertCircle :size="14" />
                    <span>{{ t.prioridad_display }}</span>
                  </div>
                </td>
                <td><span class="t-date">{{ new Date(t.creado_en).toLocaleDateString() }}</span></td>
                <td class="text-right">
                  <button class="action-btn-sm" @click="openEdit(t)"><MessageSquare :size="16" /></button>
                </td>
              </tr>
              <tr v-if="tickets.length === 0 && !loading">
                <td colspan="6" class="empty-row">No hay tickets pendientes.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Detail/Edit Modal -->
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal-content glass-panel" style="max-width: 600px">
          <header class="modal-header">
            <div>
              <h2>Gestionar Ticket #{{ selectedTicket.id }}</h2>
              <p class="modal-subtitle">Actualiza el estado y añade notas de resolución</p>
            </div>
            <button class="close-btn" @click="showModal = false">&times;</button>
          </header>
          
          <div class="ticket-info-box">
             <p><strong>Asunto:</strong> {{ selectedTicket.titulo }}</p>
             <p><strong>Descripción:</strong> {{ selectedTicket.descripcion }}</p>
             <p v-if="selectedTicket.renta"><strong>Renta Asociada:</strong> #{{ selectedTicket.renta }}</p>
          </div>

          <form class="premium-form" @submit.prevent="updateTicket">
            <div class="form-row">
              <div class="form-group">
                <label>Estado</label>
                <select v-model="editForm.estado" class="premium-select">
                  <option value="abierto">Abierto</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>
              <div class="form-group">
                <label>Prioridad</label>
                <select v-model="editForm.prioridad" class="premium-select">
                  <option value="normal">Normal</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Notas Internas / Respuesta</label>
              <textarea v-model="editForm.notas_internas" rows="4" class="premium-textarea" placeholder="Escribe aquí las acciones tomadas o respuesta interna..."></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-outline" @click="showModal = false">Cancelar</button>
              <button type="submit" class="btn-primary">Actualizar Ticket</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
.subtitle { color:var(--text-secondary); font-size:0.875rem; margin-top:0.25rem; }
.api-error { background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); color:#ef4444; padding:0.75rem 1rem; border-radius:10px; margin-bottom:1rem; font-size:0.85rem; }
.loading-state { padding:3rem; text-align:center; color:var(--text-muted); }
.empty-row { text-align:center; color:var(--text-muted); padding:2rem; }

.table-toolbar { display:flex; justify-content:space-between; align-items:center; padding:1.5rem; border-bottom:1px solid var(--border-color); gap:1rem; flex-wrap:wrap; }
.search-box { position:relative; flex:1; min-width:220px; max-width:360px; }
.search-icon { position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:var(--text-muted); }
.search-box input { width:100%; background:rgba(0,0,0,0.1); border:1px solid var(--border-color); color:var(--text-primary); padding:0.75rem 1rem 0.75rem 2.8rem; border-radius:12px; outline:none; }
[data-theme="light"] .search-box input { background:white; }

.filter-group { display:flex; gap:0.5rem; background:rgba(0,0,0,0.1); padding:0.25rem; border-radius:12px; border:1px solid var(--border-color); }
[data-theme="light"] .filter-group { background:rgba(255,255,255,0.3); }
.btn-filter { background:transparent; border:none; color:var(--text-secondary); padding:0.4rem 0.9rem; border-radius:8px; font-weight:500; cursor:pointer; transition:all 0.2s; }
.btn-filter.active { background:var(--bg-surface); color:var(--text-primary); }

.premium-table { width:100%; border-collapse:collapse; }
.premium-table th { padding:1rem 1.5rem; text-align:left; color:var(--text-muted); font-size:0.72rem; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid var(--border-color); }
.premium-table td { padding:1.2rem 1.5rem; border-bottom:1px solid var(--border-color); }

.user-cell { display:flex; flex-direction:column; gap:0.2rem; }
.t-id { font-family:monospace; color:var(--text-muted); font-size:0.8rem; }
.u-name { font-weight:600; color:var(--text-primary); }

.subject-cell { display:flex; flex-direction:column; gap:0.2rem; }
.t-title { font-weight:500; color:var(--text-primary); }
.t-cat { font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; }

.prio-cell { display:flex; align-items:center; gap:0.4rem; font-size:0.82rem; font-weight:700; text-transform:uppercase; }
.t-date { font-size:0.82rem; color:var(--text-secondary); }

.type-badge { padding:0.25rem 0.75rem; border-radius:20px; font-size:0.65rem; font-weight:700; text-transform:uppercase; border:1px solid transparent; }
.badge-indigo { background:rgba(99,102,241,0.1); color:#818cf8; border-color:rgba(99,102,241,0.2); }
.badge-violet { background:rgba(139,92,246,0.1); color:#a78bfa; border-color:rgba(139,92,246,0.2); }
.badge-rose { background:rgba(244,63,94,0.1); color:#fb7185; border-color:rgba(244,63,94,0.2); }
.badge-neutral { background:rgba(148,163,184,0.1); color:#94a3b8; border-color:rgba(148,163,184,0.2); }

.action-btn-sm { background:rgba(99,102,241,0.1); border:1px solid rgba(99,102,241,0.2); color:var(--accent-primary); width:32px; height:32px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }
.action-btn-sm:hover { background:var(--accent-primary); color:white; }

.ticket-info-box { background:rgba(0,0,0,0.1); padding:1.2rem; border-radius:12px; margin-bottom:1.5rem; border:1px solid var(--border-color); }
[data-theme="light"] .ticket-info-box { background:rgba(255,255,255,0.4); }
.ticket-info-box p { margin:0.5rem 0; font-size:0.9rem; line-height:1.4; }
.ticket-info-box strong { color:var(--text-primary); }

.modal-subtitle { font-size:0.8rem; color:var(--text-secondary); margin:0; }
.premium-form { display:flex; flex-direction:column; gap:1.2rem; }
.form-row { display:flex; gap:1.2rem; }
.form-group { display:flex; flex-direction:column; gap:0.5rem; flex:1; }
.form-group label { font-size:0.82rem; font-weight:500; color:var(--text-secondary); }
.form-group select, .premium-textarea { background:rgba(255,255,255,0.05); border:1px solid var(--border-color); color:var(--text-primary); padding:0.8rem 1rem; border-radius:12px; outline:none; width:100%; box-sizing:border-box; }
[data-theme="light"] .form-group select, [data-theme="light"] .premium-textarea { background:white; }

.modal-actions { display:flex; justify-content:flex-end; gap:1rem; margin-top:1rem; padding-top:1.5rem; border-top:1px solid var(--border-color); }
</style>
