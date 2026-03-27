<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, TicketPercent, Calendar, DollarSign, Plus, Download, Trash2, CheckCircle, XCircle } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const promociones = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const showModal = ref(false)

const form = ref({
  codigo_promocion: '',
  descripcion: '',
  tipo_descuento: 'porcentaje',
  valor_descuento: 0,
  fecha_inicio: new Date().toISOString().split('T')[0],
  fecha_fin: '',
  usos_maximos: 100,
  minimo_monto: 0,
  activa: true
})

async function fetchPromos() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('admin/promociones/')
    promociones.value = res.data.promociones ?? res.data
  } catch (e: any) {
    error.value = 'Error al cargar las promociones.'
  } finally {
    loading.value = false
  }
}

async function crearPromo() {
  error.value = ''
  try {
    await api.post('admin/promociones/', form.value)
    showModal.value = false
    fetchPromos()
  } catch (e: any) {
    error.value = e.response?.data?.error || 'Error al crear la promoción.'
  }
}

async function desactivarPromo(id: number) {
  if (!confirm('¿Seguro que deseas desactivar esta promoción?')) return
  try {
    await api.delete(`admin/promociones/${id}/`)
    fetchPromos()
  } catch (e: any) {
    alert('Error al desactivar la promoción.')
  }
}

function exportPDF() {
  const doc = new jsPDF()
  doc.text('Listado de Promociones y Cupones', 14, 20)
  autoTable(doc, {
    startY: 30,
    head: [['Código', 'Descripción', 'Descuento', 'Vigencia', 'Estado']],
    body: promociones.value.map(p => [
      p.codigo_promocion,
      p.descripcion,
      p.tipo_descuento === 'porcentaje' ? `${p.valor_descuento}%` : `$${p.valor_descuento}`,
      `${p.fecha_inicio} al ${p.fecha_fin}`,
      p.activa ? 'ACTIVA' : 'INACTIVA'
    ]),
    headStyles: { fillColor: [79, 70, 229] }
  })
  doc.save('promociones.pdf')
}

onMounted(fetchPromos)
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Marketing y Promociones</h1>
          <p class="subtitle">Gestiona códigos de descuento y campañas especiales</p>
        </div>
        <div class="quick-actions" style="display:flex;gap:1rem">
          <button class="btn-outline" @click="exportPDF" :disabled="promociones.length === 0">
            <Download :size="18" style="margin-right:0.5rem" /> Exportar Lista
          </button>
          <button class="btn-primary" @click="showModal = true">
            <Plus :size="18" style="margin-right:0.5rem" /> Nueva Promo
          </button>
        </div>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando promociones...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>Código / Descripción</th>
                <th>Descuento</th>
                <th>Vigencia</th>
                <th>Usos</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in promociones" :key="p.id" :class="{ 'inactive-row': !p.activa }">
                <td>
                  <div class="promo-cell">
                    <span class="p-code">{{ p.codigo_promocion }}</span>
                    <span class="p-desc">{{ p.descripcion || 'Sin descripción' }}</span>
                  </div>
                </td>
                <td>
                  <span class="p-val">
                    {{ p.tipo_descuento === 'porcentaje' ? p.valor_descuento + '%' : '$' + p.valor_descuento }}
                  </span>
                </td>
                <td>
                  <div class="date-range">
                    <span>{{ p.fecha_inicio }}</span>
                    <span class="sep">→</span>
                    <span>{{ p.fecha_fin }}</span>
                  </div>
                </td>
                <td>
                  <div class="usage-info">
                    <strong>{{ p.usos_actuales }}</strong> / {{ p.usos_maximos }}
                  </div>
                </td>
                <td>
                  <span :class="['status-k', p.activa ? 'status-success' : 'status-danger']">
                    <CheckCircle v-if="p.activa" :size="14" />
                    <XCircle v-else :size="14" />
                    <span>{{ p.activa ? 'Activa' : 'Inactiva' }}</span>
                  </span>
                </td>
                <td class="text-right">
                  <button v-if="p.activa" class="action-btn-sm danger" @click="desactivarPromo(p.id)">
                    <Trash2 :size="16" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal -->
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal-content glass-panel" style="max-width: 500px">
          <header class="modal-header">
            <h2>Configurar Nueva Promoción</h2>
            <button class="close-btn" @click="showModal = false">&times;</button>
          </header>
          <form class="premium-form" @submit.prevent="crearPromo">
            <div class="form-group">
              <label>Código Promocional</label>
              <input v-model="form.codigo_promocion" type="text" placeholder="EJ: VERANO2024" required class="mono uppercase" />
            </div>
            
            <div class="form-group">
              <label>Descripción</label>
              <input v-model="form.descripcion" type="text" placeholder="Breve detalle de la promo" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Tipo de Descuento</label>
                <select v-model="form.tipo_descuento" class="premium-select">
                  <option value="porcentaje">Porcentaje (%)</option>
                  <option value="fijo">Monto Fijo ($)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Valor</label>
                <input v-model="form.valor_descuento" type="number" step="0.01" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Fecha Inicio</label>
                <input v-model="form.fecha_inicio" type="date" required />
              </div>
              <div class="form-group">
                <label>Fecha Fin</label>
                <input v-model="form.fecha_fin" type="date" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Usos Máximos</label>
                <input v-model="form.usos_maximos" type="number" />
              </div>
              <div class="form-group">
                <label>Mínimo de Renta ($)</label>
                <input v-model="form.minimo_monto" type="number" step="1" />
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-outline" @click="showModal = false">Cancelar</button>
              <button type="submit" class="btn-primary">Habilitar Promo</button>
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
.loading-state { padding:3rem; text-align:center; color:var(--text-muted); }

.premium-table { width:100%; border-collapse:collapse; }
.premium-table th { padding:1rem 1.5rem; text-align:left; color:var(--text-muted); font-size:0.72rem; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid var(--border-color); }
.premium-table td { padding:1.2rem 1.5rem; border-bottom:1px solid var(--border-color); }

.inactive-row td { opacity:0.6; grayscale:1; }

.promo-cell { display:flex; flex-direction:column; gap:0.2rem; }
.p-code { font-family:monospace; font-weight:700; color:var(--accent-primary); font-size:1.1rem; letter-spacing:0.05em; }
.p-desc { font-size:0.82rem; color:var(--text-secondary); }

.p-val { font-size:1.1rem; font-weight:700; color:var(--text-primary); }

.date-range { display:flex; align-items:center; gap:0.5rem; font-size:0.85rem; color:var(--text-secondary); }
.sep { color:var(--text-muted); }

.usage-info { font-size:0.9rem; color:var(--text-secondary); }
.usage-info strong { color:var(--text-primary); }

.status-k { display:flex; align-items:center; gap:0.4rem; font-size:0.8rem; font-weight:700; text-transform:uppercase; }
.status-success { color:#10b981; }
.status-danger { color:#ef4444; }

.action-btn-sm { background:rgba(255,255,255,0.05); border:1px solid var(--border-color); color:var(--text-muted); width:32px; height:32px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }
.action-btn-sm.danger { color:#ef4444; }
.action-btn-sm.danger:hover { background:#ef4444; color:white; }

.modal-content { width:90%; padding:2rem; border-radius:24px; }
.modal-header h2 { font-size:1.4rem; margin:0; }
.close-btn { background:transparent; border:none; font-size:1.8rem; color:var(--text-muted); cursor:pointer; }

.premium-form { display:flex; flex-direction:column; gap:1.2rem; }
.form-row { display:flex; gap:1.2rem; }
.form-group { display:flex; flex-direction:column; gap:0.5rem; flex:1; }
.form-group label { font-size:0.82rem; font-weight:500; color:var(--text-secondary); }
.form-group input, .premium-select { background:rgba(255,255,255,0.05); border:1px solid var(--border-color); color:var(--text-primary); padding:0.8rem 1rem; border-radius:12px; outline:none; font-family:inherit; }
[data-theme="light"] .form-group input, [data-theme="light"] .premium-select { background:white; }

.mono { font-family:monospace; }
.uppercase { text-transform:uppercase; }

.modal-actions { display:flex; justify-content:flex-end; gap:1rem; margin-top:1rem; padding-top:1.5rem; border-top:1px solid var(--border-color); }
</style>
