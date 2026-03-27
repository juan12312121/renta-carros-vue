<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { 
  Activity, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Database,
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'

useTheme()

const logs = ref<any[]>([])
const loading = ref(true)
const filterTable = ref('')
const totalLogs = ref(0)

async function fetchLogs() {
  loading.value = true
  try {
    const res = await api.get(`admin/auditoria/?tabla=${filterTable.value}`)
    logs.value = res.data.logs
    totalLogs.value = res.data.total
  } catch (e) {
    console.error('Error fetching audit logs:', e)
  } finally {
    loading.value = false
  }
}

function getActionClass(action: string) {
  switch (action.toUpperCase()) {
    case 'INSERT': return 'act-insert'
    case 'UPDATE': return 'act-update'
    case 'DELETE': return 'act-delete'
    default: return 'act-other'
  }
}

function formatJson(json: any) {
  if (!json) return 'N/A'
  if (typeof json === 'string') return json
  return JSON.stringify(json, null, 2)
}

onMounted(fetchLogs)
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div class="header-left">
          <div class="icon-sq"><Activity :size="24" /></div>
          <div>
            <h1>Auditoría del Sistema</h1>
            <p class="subtitle">Seguimiento de acciones críticas y cambios en la base de datos</p>
          </div>
        </div>
        
        <div class="stats-mini glass-panel">
          <div class="s-item">
            <span class="l">Total Registros</span>
            <span class="v">{{ totalLogs }}</span>
          </div>
          <button @click="fetchLogs" class="refresh-btn" :class="{ rotating: loading }">
            <RefreshCw :size="18" />
          </button>
        </div>
      </header>

      <!-- Filters -->
      <section class="filters-bar glass-panel">
        <div class="f-group">
          <Filter :size="16" />
          <select v-model="filterTable" @change="fetchLogs" class="premium-select">
            <option value="">Todas las tablas</option>
            <option value="usuarios">Usuarios</option>
            <option value="vehiculos">Vehículos</option>
            <option value="rentales">Rentales</option>
            <option value="pagos">Pagos</option>
            <option value="promociones">Promociones</option>
          </select>
        </div>
        
        <div class="f-group flex-1">
          <Search :size="16" />
          <input type="text" placeholder="Buscar por usuario o acción..." class="premium-input" />
        </div>
      </section>

      <!-- Logs Timeline/Table -->
      <section class="logs-section glass-panel">
        <div v-if="loading && logs.length === 0" class="loading-state">
          <div class="spinner"></div>
          <p>Consultando historial de auditoría...</p>
        </div>

        <div v-else-if="logs.length === 0" class="empty-state">
          <Activity :size="48" class="muted" />
          <p>No se encontraron registros de auditoría.</p>
        </div>

        <div v-else class="table-container">
          <table class="premium-table">
            <thead>
              <tr>
                <th>Fecha / Hora</th>
                <th>Usuario</th>
                <th>Entidad / Acción</th>
                <th>Detalles del Cambio</th>
                <th>Origen IP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log.id">
                <td class="date-cell">
                  <span>{{ new Date(log.fecha).toLocaleDateString() }}</span>
                  <span class="time">{{ new Date(log.fecha).toLocaleTimeString() }}</span>
                </td>
                <td>
                  <div class="user-cell">
                    <div class="u-avatar"><User :size="14" /></div>
                    <span>{{ log.usuario_nombre }}</span>
                  </div>
                </td>
                <td>
                  <div class="action-cell">
                    <span class="entity-tag"><Database :size="12" /> {{ log.tabla }}</span>
                    <span :class="['action-tag', getActionClass(log.accion)]">{{ log.accion }}</span>
                  </div>
                </td>
                <td>
                  <div class="diff-cell">
                    <div v-if="log.datos_anteriores" class="diff-box old" title="Dato Anterior">
                      {{ formatJson(log.datos_anteriores).substring(0, 50) }}...
                    </div>
                    <ArrowRight v-if="log.datos_anteriores && log.datos_nuevos" :size="14" class="arrow" />
                    <div v-if="log.datos_nuevos" class="diff-box new" title="Dato Nuevo">
                      {{ formatJson(log.datos_nuevos).substring(0, 50) }}...
                    </div>
                  </div>
                </td>
                <td class="ip-cell">
                  <code>{{ log.ip || '---' }}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer class="logs-footer">
        <p><ShieldCheck :size="14" /> Los registros de auditoría son inmutables y se conservan por 90 días por seguridad.</p>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
.header-left { display: flex; gap: 1.25rem; align-items: center; }
.icon-sq { width: 48px; height: 48px; background: var(--accent-primary); color: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }

.stats-mini { display: flex; align-items: center; gap: 1.5rem; padding: 0.75rem 1.5rem; border-radius: 15px; }
.s-item { display: flex; flex-direction: column; }
.s-item .l { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase; }
.s-item .v { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); }

.refresh-btn { background: transparent; border: none; color: var(--text-secondary); cursor: pointer; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.refresh-btn:hover { background: rgba(0,0,0,0.05); color: var(--accent-primary); }
.refresh-btn.rotating { animation: spin 1s linear infinite; }

/* Filters */
.filters-bar { display: flex; gap: 1.5rem; padding: 1rem 1.5rem; border-radius: 18px; margin-bottom: 2rem; align-items: center; }
.f-group { display: flex; align-items: center; gap: 0.75rem; color: var(--text-muted); }
.premium-select, .premium-input { background: transparent; border: none; color: var(--text-primary); outline: none; font-size: 0.9rem; }
.flex-1 { flex: 1; }

/* Logs Section */
.logs-section { padding: 1rem; border-radius: 24px; min-height: 500px; }
.premium-table { width: 100%; border-collapse: collapse; }
.premium-table th { text-align: left; padding: 1rem 1.5rem; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; border-bottom: 1px solid var(--border-color); }
.premium-table td { padding: 1.1rem 1.5rem; border-bottom: 1px solid var(--border-color); font-size: 0.85rem; }

.date-cell { display: flex; flex-direction: column; }
.date-cell .time { font-size: 0.75rem; color: var(--text-muted); }

.user-cell { display: flex; align-items: center; gap: 0.6rem; font-weight: 600; color: var(--text-primary); }
.u-avatar { width: 24px; height: 24px; background: rgba(99, 102, 241, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--accent-primary); }

.action-cell { display: flex; flex-direction: column; gap: 0.35rem; }
.entity-tag { font-size: 0.7rem; font-weight: 700; color: var(--text-muted); display: flex; align-items: center; gap: 4px; text-transform: uppercase; }
.action-tag { padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.7rem; font-weight: 800; width: fit-content; }
.act-insert { background: rgba(16, 185, 129, 0.1); color: #10b981; }
.act-update { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
.act-delete { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
.act-other { background: rgba(148, 163, 184, 0.1); color: #94a3b8; }

.diff-cell { display: flex; align-items: center; gap: 0.5rem; }
.diff-box { font-family: monospace; font-size: 0.7rem; padding: 0.3rem 0.5rem; border-radius: 6px; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.diff-box.old { background: rgba(239, 68, 68, 0.05); color: #ef4444; }
.diff-box.new { background: rgba(16, 185, 129, 0.05); color: #10b981; }
.arrow { color: var(--text-muted); flex-shrink: 0; }

.ip-cell code { background: rgba(0,0,0,0.03); padding: 0.2rem 0.4rem; border-radius: 4px; font-size: 0.75rem; color: var(--text-muted); }

.logs-footer { margin-top: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.8rem; }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
