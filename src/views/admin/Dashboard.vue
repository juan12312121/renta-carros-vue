<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Sun, Moon, Users, Car, Calendar, DollarSign, AlertCircle } from 'lucide-vue-next'
import { useTheme } from '../../composables/useTheme'
import api from '../../api/axios'

const { isDark, toggleTheme } = useTheme()
const stats = ref<any>(null)
const loading = ref(true)

async function fetchStats() {
  try {
    const res = await api.get('admin/dashboard/')
    stats.value = res.data
  } catch (e) {
    console.error('Error fetching dashboard stats:', e)
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    
    <main class="dashboard-content">
      <div v-if="!loading && stats" class="dashboard-metrics-grid">
        <div class="stat-card glass-panel">
          <div class="stat-icon blue"><Users :size="20" /></div>
          <div class="stat-info">
            <span class="stat-label">Clientes / Chóferes</span>
            <span class="stat-value">{{ stats.usuarios.total_clientes }} / {{ stats.usuarios.total_choferes }}</span>
          </div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-icon purple"><Car :size="20" /></div>
          <div class="stat-info">
            <span class="stat-label">Flota (Disponibles)</span>
            <span class="stat-value">{{ stats.vehiculos.total }} ({{ stats.vehiculos.disponibles }})</span>
          </div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-icon green"><Calendar :size="20" /></div>
          <div class="stat-info">
            <span class="stat-label">Rentas este Mes</span>
            <span class="stat-value">{{ stats.rentales.este_mes }}</span>
          </div>
        </div>
        <div class="stat-card glass-panel">
          <div class="stat-icon orange"><DollarSign :size="20" /></div>
          <div class="stat-info">
            <span class="stat-label">Ingresos Semanales</span>
            <span class="stat-value">${{ stats.finanzas.ingresos_semana.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <div class="main-content-grid">
        <!-- Main Chart Section -->
        <section class="glass-panel chart-section">
          <div class="section-header">
            <h2>Flujo de Ingresos</h2>
            <div class="filters">
              <span class="active">Semana</span>
              <span>Mes</span>
              <span>Año</span>
            </div>
          </div>
          <div class="chart-skeleton">
            <div class="bar" style="height: 40%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar" style="height: 60%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar" style="height: 45%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar" style="height: 80%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar active" style="height: 95%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar" style="height: 70%">
                <div class="bar-glow"></div>
            </div>
            <div class="bar" style="height: 55%">
                <div class="bar-glow"></div>
            </div>
          </div>
        </section>

        <!-- Right Sidebar Activities -->
        <section class="glass-panel activity-section">
          <h2>Actividad Reciente</h2>
          <ul class="activity-list">
            <li class="activity-item">
              <div class="activity-indicator blue"></div>
              <div class="activity-content">
                <p><strong>Juan Pérez</strong> reservó un <em>Tesla Model 3</em></p>
                <span>Hace 10 minutos</span>
              </div>
            </li>
            <li class="activity-item">
              <div class="activity-indicator green"></div>
              <div class="activity-content">
                <p>Pago completado <strong>#FAC-1002</strong> por $250</p>
                <span>Hace 45 minutos</span>
              </div>
            </li>
            <li class="activity-item">
              <div class="activity-indicator red"></div>
              <div class="activity-content">
                <p>Vehículo <strong>Mazda 3</strong> enviado a taller</p>
                <span>Hace 2 horas</span>
              </div>
            </li>
            <li class="activity-item">
              <div class="activity-indicator yellow"></div>
              <div class="activity-content">
                <p>Nuevo chófer en espera de verificación.</p>
                <span>Hace 4 horas</span>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  animation: fadeIn 0.5s ease-out;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn-icon {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  color: var(--text-primary);
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-icon:hover {
  background: var(--bg-surface);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-primary:hover { transform:translateY(-2px); }
.dashboard-metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
  animation: fadeIn 0.6s ease-out;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.5rem;
  transition: transform 0.2s;
}

.stat-card:hover { transform: translateY(-4px); }

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.blue { background: linear-gradient(135deg, #3b82f6, #2563eb); }
.stat-icon.purple { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
.stat-icon.green { background: linear-gradient(135deg, #10b981, #059669); }
.stat-icon.orange { background: linear-gradient(135deg, #f59e0b, #d97706); }

.stat-info { display: flex; flex-direction: column; }
.stat-label { font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
.stat-value { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); margin-top: 0.2rem; }

.main-content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.chart-section {
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.filters span {
  font-size: 0.875rem;
  color: var(--text-muted);
  cursor: pointer;
  margin-left: 1rem;
  transition: color 0.2s;
}

.filters span:hover { color: var(--text-primary); }
.filters span.active {
  color: var(--accent-primary);
  font-weight: 600;
}

.chart-skeleton {
  height: 250px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 1rem 0 0 0;
  gap: 1rem;
}

.bar {
  flex: 1;
  background: rgba(99, 102, 241, 0.15);
  border-radius: 8px 8px 0 0;
  position: relative;
  transition: height 1s ease-out, background 0.3s;
}

.bar:hover, .bar.active {
  background: linear-gradient(to top, rgba(99, 102, 241, 0.2), var(--accent-primary));
}

.bar-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 10px;
  background: rgba(255,255,255,0.5);
  filter: blur(5px);
  border-radius: 10px;
  opacity: 0;
  transition: opacity 0.3s;
}

[data-theme="light"] .bar-glow {
  background: rgba(255,255,255,0.8);
}

.bar:hover .bar-glow, .bar.active .bar-glow {
  opacity: 1;
}

.activity-section {
  padding: 1.5rem;
}

.activity-section h2 {
  font-size: 1.25rem;
  margin-bottom: 1.5rem;
}

.activity-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.activity-item {
  display: flex;
  gap: 1rem;
}

.activity-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-top: 0.25rem;
  position: relative;
}

.activity-indicator::after {
  content: '';
  position: absolute;
  top: -4px; right: -4px; bottom: -4px; left: -4px;
  border-radius: 50%;
  background: inherit;
  opacity: 0.3;
  animation: pulse 2s infinite;
}

.activity-indicator.blue { background: #3b82f6; }
.activity-indicator.green { background: #10b981; }
.activity-indicator.red { background: #ef4444; }
.activity-indicator.yellow { background: #f59e0b; }

.activity-content p {
  color: var(--text-primary);
  font-size: 0.9rem;
  line-height: 1.4;
  margin-bottom: 0.25rem;
}

.activity-content span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.5); opacity: 0; }
  100% { transform: scale(1); opacity: 0; }
}

@media (max-width: 1200px) {
  .main-content-grid { grid-template-columns: 1fr; }
}
</style>
