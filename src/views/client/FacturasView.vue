<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import { 
  FileText, 
  Download, 
  Search, 
  Calendar, 
  CreditCard,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-vue-next'
import api from '../../api/axios'

const facturas = ref<any[]>([])
const loading = ref(true)
const searchQuery = ref('')

async function fetchFacturas() {
  try {
    const res = await api.get('cliente/facturas/')
    facturas.value = res.data.facturas
  } catch (e) {
    console.error('Error fetching invoices:', e)
  } finally {
    loading.value = false
  }
}

function getStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case 'pagada': return 'status-paid'
    case 'pendiente': return 'status-pending'
    case 'cancelada': return 'status-cancelled'
    default: return ''
  }
}

onMounted(fetchFacturas)
</script>

<template>
  <div class="client-layout">
    <ClientNavbar />
    
    <main class="facturas-page">
      <div class="container">
        <!-- Header -->
        <header class="page-header">
          <div class="title-wrap">
            <div class="icon-box"><FileText :size="24" /></div>
            <div>
              <h1>Mis Facturas</h1>
              <p>Historial completo de tus pagos y documentos fiscales</p>
            </div>
          </div>
          
          <div class="search-wrap glass-panel">
            <Search :size="18" />
            <input v-model="searchQuery" type="text" placeholder="Buscar por número o fecha..." />
          </div>
        </header>

        <!-- Stats Row -->
        <section class="stats-grid">
          <div class="stat-card glass-panel">
            <div class="s-icon blue"><FileText :size="20" /></div>
            <div class="s-data">
              <span class="s-label">Total Documentos</span>
              <span class="s-val">{{ facturas.length }}</span>
            </div>
          </div>
          <div class="stat-card glass-panel">
            <div class="s-icon green"><CheckCircle :size="20" /></div>
            <div class="s-data">
              <span class="s-label">Pagadas</span>
              <span class="s-val">{{ facturas.filter(f => f.estado === 'pagada').length }}</span>
            </div>
          </div>
        </section>

        <!-- Invoices List -->
        <section class="facturas-list glass-panel">
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Obteniendo tus documentos...</p>
          </div>

          <div v-else-if="facturas.length === 0" class="empty-state">
            <div class="empty-icon"><FileText :size="64" /></div>
            <h3>No tienes facturas aún</h3>
            <p>Tus facturas aparecerán aquí una vez que completes una reservación y realices el pago.</p>
            <router-link to="/" class="btn-primary">Explorar Vehículos</router-link>
          </div>

          <div v-else class="table-container">
            <table class="premium-table">
              <thead>
                <tr>
                  <th>N° Factura</th>
                  <th>Fecha Emisión</th>
                  <th>Concepto</th>
                  <th>Monto Total</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="f in facturas" :key="f.id">
                  <td>
                    <div class="factura-id">
                      <strong>{{ f.numero }}</strong>
                      <span>ID: {{ f.id }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="date-cell">
                      <Calendar :size="14" />
                      {{ new Date(f.fecha).toLocaleDateString() }}
                    </div>
                  </td>
                  <td>Renta de Vehículo</td>
                  <td class="amount">${{ f.total.toLocaleString() }}</td>
                  <td>
                    <span :class="['status-badge', getStatusClass(f.estado)]">
                      <CheckCircle v-if="f.estado === 'pagada'" :size="12" />
                      <Clock v-else :size="12" />
                      {{ f.estado }}
                    </span>
                  </td>
                  <td class="text-right">
                    <div class="actions">
                      <a v-if="f.pdf_url" :href="f.pdf_url" target="_blank" class="action-btn" title="Descargar PDF">
                        <Download :size="18" />
                      </a>
                      <router-link :to="'/reserva/' + f.rental_uuid" class="action-btn" title="Ver Detalles">
                        <ExternalLink :size="18" />
                      </router-link>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Help Box -->
        <section class="help-box glass-panel">
          <div class="help-content">
            <div class="h-icon"><CreditCard :size="24" /></div>
            <div>
              <h4>¿Necesitas una factura personalizada?</h4>
              <p>Si requieres CFDI o datos de facturación específicos, por favor contacta a soporte técnico.</p>
            </div>
          </div>
          <router-link to="/perfil?tab=soporte" class="btn-outline">Ir a Soporte</router-link>
        </section>
      </div>
    </main>

    <ClientFooter />
  </div>
</template>

<style scoped>
.facturas-page { padding: 120px 0 80px; background: var(--bg-secondary); min-height: 100vh; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }

/* Header */
.page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 3rem; }
.title-wrap { display: flex; gap: 1.25rem; align-items: center; }
.icon-box { width: 48px; height: 48px; background: var(--accent-primary); color: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
.page-header h1 { font-size: 2.25rem; font-weight: 800; margin-bottom: 0.25rem; color: var(--text-primary); }
.page-header p { color: var(--text-secondary); }

.search-wrap { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1.25rem; border-radius: 15px; width: 350px; }
.search-wrap input { background: transparent; border: none; outline: none; flex: 1; color: var(--text-primary); font-size: 0.9rem; }

/* Stats Row */
.stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-bottom: 2rem; }
.stat-card { padding: 1.5rem; border-radius: 20px; display: flex; align-items: center; gap: 1.5rem; }
.s-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
.s-icon.blue { background: rgba(99, 102, 241, 0.1); color: var(--accent-primary); }
.s-icon.green { background: rgba(16, 185, 129, 0.1); color: #10b981; }
.s-label { display: block; font-size: 0.8rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; }
.s-val { display: block; font-size: 1.5rem; font-weight: 800; color: var(--text-primary); }

/* List */
.facturas-list { border-radius: 24px; padding: 1rem; overflow: hidden; min-height: 400px; }
.loading-state { padding: 5rem; text-align: center; color: var(--text-muted); }
.spinner { width: 40px; height: 40px; border: 3px solid rgba(0,0,0,0.1); border-top-color: var(--accent-primary); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }

.empty-state { padding: 5rem; text-align: center; }
.empty-icon { color: var(--text-muted); opacity: 0.2; margin-bottom: 1.5rem; }
.empty-state h3 { font-size: 1.5rem; margin-bottom: 0.75rem; }
.empty-state p { color: var(--text-secondary); max-width: 400px; margin: 0 auto 2rem; }

/* Table */
.table-container { overflow-x: auto; }
.premium-table { width: 100%; border-collapse: collapse; }
.premium-table th { text-align: left; padding: 1rem 1.5rem; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); border-bottom: 1px solid var(--border-color); }
.premium-table td { padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--border-color); vertical-align: middle; }

.factura-id strong { display: block; color: var(--text-primary); margin-bottom: 0.2rem; }
.factura-id span { font-size: 0.75rem; color: var(--text-muted); }

.date-cell { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; color: var(--text-secondary); }
.amount { font-weight: 700; color: var(--text-primary); }

.status-badge { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.75rem; border-radius: 30px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
.status-paid { background: rgba(16, 185, 129, 0.1); color: #10b981; }
.status-pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
.status-cancelled { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

.actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
.action-btn { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.03); color: var(--text-secondary); transition: all 0.2s; text-decoration: none; border: none; cursor: pointer; }
.action-btn:hover { background: var(--accent-primary); color: white; transform: translateY(-2px); }

/* Help Box */
.help-box { margin-top: 3rem; padding: 2rem; border-radius: 24px; display: flex; align-items: center; justify-content: space-between; border: 1px dashed var(--accent-primary); }
.help-content { display: flex; gap: 1.5rem; align-items: center; }
.h-icon { width: 48px; height: 48px; border-radius: 50%; background: rgba(99, 102, 241, 0.1); color: var(--accent-primary); display: flex; align-items: center; justify-content: center; }
.help-content h4 { font-size: 1.1rem; margin-bottom: 0.25rem; }
.help-content p { font-size: 0.9rem; color: var(--text-secondary); }

@media (max-width: 900px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
  .search-wrap { width: 100%; }
  .stats-grid { grid-template-columns: 1fr; }
  .help-box { flex-direction: column; gap: 1.5rem; text-align: center; }
  .help-content { flex-direction: column; }
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
