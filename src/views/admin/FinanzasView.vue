<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, Download, DollarSign, TrendingUp, CreditCard } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const pagos = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const activeFilter = ref('todos')

async function fetchPagos() {
  loading.value = true
  error.value = ''
  try {
    const params: any = {}
    if (activeFilter.value !== 'todos') params.estado = activeFilter.value
    const res = await api.get('admin/pagos/', { params })
    pagos.value = res.data.pagos ?? res.data
  } catch (e: any) {
    error.value = e.response?.data?.error ?? 'Error al cargar pagos.'
  } finally {
    loading.value = false
  }
}

function setFilter(f: string) { activeFilter.value = f; fetchPagos() }

onMounted(fetchPagos)

// Summary computed
const totalIngresos = computed(() =>
  pagos.value.filter(p => p.estado === 'completado').reduce((s, p) => s + Number(p.monto), 0)
)
const totalPendiente = computed(() =>
  pagos.value.filter(p => p.estado === 'pendiente').reduce((s, p) => s + Number(p.monto), 0)
)
const totalTransacciones = computed(() => pagos.value.length)

const getStatusBadge = (estado: string) => {
  switch (estado) {
    case 'completado': return 'status-success'
    case 'pendiente': return 'status-warning'
    case 'reembolsado': return 'status-danger'
    case 'fallido': return 'status-danger'
    default: return 'status-neutral'
  }
}

const metodoLabel: Record<string, string> = {
  tarjeta: 'Tarjeta', transferencia: 'Transferencia', efectivo: 'Efectivo', paypal: 'PayPal'
}

function exportToPDF() {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Reporte Financiero - Rent-A-Car', 14, 20)
  
  doc.setFontSize(10)
  doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 28)
  doc.text(`Total Ingresos: $${totalIngresos.value.toFixed(2)}`, 14, 35)
  doc.text(`Total Pendiente: $${totalPendiente.value.toFixed(2)}`, 14, 42)

  const tableData = pagos.value.map(p => [
    p.uuid?.slice(0,8) ?? p.id,
    p.renta,
    metodoLabel[p.metodo_pago] ?? p.metodo_pago,
    p.creado_en?.split('T')[0],
    p.estado.toUpperCase(),
    `$${Number(p.monto).toFixed(2)}`
  ])

  autoTable(doc, {
    startY: 50,
    head: [['ID', 'Renta #', 'Método', 'Fecha', 'Estado', 'Monto']],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] }
  })

  doc.save(`reporte-financiero-${new Date().toISOString().split('T')[0]}.pdf`)
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Finanzas y Facturación</h1>
          <p class="subtitle">Supervisa los pagos, facturas y métricas financieras</p>
        </div>
        <div class="quick-actions">
          <button class="btn-outline" @click="exportToPDF" :disabled="pagos.length === 0">
            <Download :size="18" style="margin-right:0.5rem" /> Exportar PDF
          </button>
        </div>
      </header>

      <!-- Metric Cards -->
      <div class="finance-metrics">
        <div class="metric-card glass-panel">
          <div class="metric-icon green-bg"><DollarSign :size="20" /></div>
          <div class="metric-details">
            <span class="m-label">Ingresos (visible)</span>
            <span class="m-value">${{ totalIngresos.toFixed(2) }}</span>
          </div>
        </div>
        <div class="metric-card glass-panel">
          <div class="metric-icon orange-bg"><TrendingUp :size="20" /></div>
          <div class="metric-details">
            <span class="m-label">Por Cobrar</span>
            <span class="m-value">${{ totalPendiente.toFixed(2) }}</span>
          </div>
        </div>
        <div class="metric-card glass-panel">
          <div class="metric-icon purple-bg"><CreditCard :size="20" /></div>
          <div class="metric-details">
            <span class="m-label">Transacciones</span>
            <span class="m-value">{{ totalTransacciones }}</span>
          </div>
        </div>
      </div>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div class="search-box">
            <Search :size="18" class="search-icon" />
            <input type="text" placeholder="Buscar factura o cliente..." />
          </div>
          <div class="filter-group">
            <button :class="['btn-filter', activeFilter === 'todos' && 'active']" @click="setFilter('todos')">Todos</button>
            <button :class="['btn-filter', activeFilter === 'completado' && 'active']" @click="setFilter('completado')">Pagados</button>
            <button :class="['btn-filter', activeFilter === 'pendiente' && 'active']" @click="setFilter('pendiente')">Pendientes</button>
            <button :class="['btn-filter', activeFilter === 'reembolsado' && 'active']" @click="setFilter('reembolsado')">Reembolsos</button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando pagos...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>Pago ID</th>
                <th>Renta #</th>
                <th>Método</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th class="text-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in pagos" :key="p.id">
                <td class="invoice-id">{{ p.uuid?.slice(0,8) ?? '#' + p.id }}</td>
                <td class="mono">{{ p.renta }}</td>
                <td>{{ metodoLabel[p.metodo_pago] ?? p.metodo_display ?? p.metodo_pago }}</td>
                <td class="mono">{{ p.creado_en?.split('T')[0] }}</td>
                <td><span :class="['status-badge', getStatusBadge(p.estado)]">{{ p.estado_display ?? p.estado }}</span></td>
                <td class="text-right price-col"><strong>${{ Number(p.monto).toFixed(2) }}</strong></td>
              </tr>
              <tr v-if="pagos.length === 0 && !loading">
                <td colspan="6" class="empty-row">No hay pagos registrados.</td>
              </tr>
            </tbody>
          </table>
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
.finance-metrics { display:grid; grid-template-columns:repeat(3,1fr); gap:1.5rem; margin-bottom:2rem; }
.metric-card { display:flex; align-items:center; gap:1.5rem; padding:1.5rem; }
.metric-icon { width:50px; height:50px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:white; }
.green-bg { background:linear-gradient(135deg,#10b981,#059669); }
.orange-bg { background:linear-gradient(135deg,#f59e0b,#d97706); }
.purple-bg { background:linear-gradient(135deg,#8b5cf6,#6d28d9); }
.metric-details { display:flex; flex-direction:column; }
.m-label { font-size:0.8rem; color:var(--text-secondary); text-transform:uppercase; letter-spacing:0.05em; font-weight:500; }
.m-value { font-size:1.75rem; font-weight:700; color:var(--text-primary); margin-top:0.2rem; }
.btn-primary { display:flex; align-items:center; background:linear-gradient(135deg,var(--accent-primary),var(--accent-secondary)); color:white; border:none; padding:0.75rem 1.5rem; border-radius:12px; font-weight:600; cursor:pointer; transition:all 0.2s; box-shadow:0 4px 15px rgba(99,102,241,0.3); }
.table-container { display:flex; flex-direction:column; overflow:hidden; }
.table-toolbar { display:flex; justify-content:space-between; align-items:center; padding:1.5rem; border-bottom:1px solid var(--border-color); gap:1rem; flex-wrap:wrap; }
.search-box { position:relative; flex:1; min-width:200px; max-width:360px; }
.search-icon { position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:var(--text-muted); }
.search-box input { width:100%; box-sizing:border-box; background:rgba(0,0,0,0.1); border:1px solid var(--border-color); color:var(--text-primary); padding:0.7rem 1rem 0.7rem 2.8rem; border-radius:10px; outline:none; font-family:inherit; }
[data-theme="light"] .search-box input { background:rgba(255,255,255,0.5); }
.filter-group { display:flex; gap:0.5rem; background:rgba(0,0,0,0.1); padding:0.25rem; border-radius:12px; border:1px solid var(--border-color); }
[data-theme="light"] .filter-group { background:rgba(255,255,255,0.3); }
.btn-filter { background:transparent; border:none; color:var(--text-secondary); padding:0.4rem 1rem; border-radius:8px; font-weight:500; cursor:pointer; transition:all 0.2s; }
.btn-filter.active { background:var(--bg-surface); color:var(--text-primary); }
.table-wrapper { overflow-x:auto; }
.premium-table { width:100%; border-collapse:collapse; text-align:left; }
.premium-table th { padding:1rem 1.5rem; color:var(--text-muted); font-weight:600; font-size:0.75rem; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid var(--border-color); }
.premium-table td { padding:1rem 1.5rem; vertical-align:middle; border-bottom:1px solid rgba(255,255,255,0.03); }
[data-theme="light"] .premium-table td { border-bottom:1px solid rgba(0,0,0,0.04); }
.premium-table tbody tr:hover td { background:rgba(99,102,241,0.03); }
.invoice-id { font-family:monospace; font-weight:700; color:var(--accent-primary); }
.mono { font-family:monospace; color:var(--text-secondary); }
.text-right { text-align:right; }
.price-col strong { color:var(--text-primary); font-size:1.05rem; }
@media(max-width:900px) { .finance-metrics { grid-template-columns:repeat(2,1fr); } }
@media(max-width:600px) { .finance-metrics { grid-template-columns:1fr; } }
</style>
