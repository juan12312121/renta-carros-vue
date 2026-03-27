<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Send, Users, Bell, Info, AlertTriangle, CheckCircle, Search, Mail } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'

useTheme()

const loading = ref(false)
const success = ref('')
const error = ref('')

const form = ref({
  titulo: '',
  mensaje: '',
  tipo: 'general', // general, promocion, alerta, sistema
  destinatarios: 'todos' // todos, clientes, choferes
})

async function enviarNotificacion() {
  loading.value = true
  success.value = ''
  error.value = ''
  try {
    const res = await api.post('admin/notificaciones/enviar/', form.value)
    success.value = res.data.mensaje
    // Clear form
    form.value = {
      titulo: '',
      mensaje: '',
      tipo: 'general',
      destinatarios: 'todos'
    }
  } catch (e: any) {
    error.value = e.response?.data?.error || 'Error al enviar la notificación.'
  } finally {
    loading.value = false
  }
}

const getTipoIcon = (tipo: string) => {
  switch (tipo) {
    case 'alerta': return AlertTriangle
    case 'promocion': return Bell
    case 'sistema': return Info
    default: return Mail
  }
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Mensajería y Comunicados</h1>
          <p class="subtitle">Envía anuncios importantes y alertas masivas a los usuarios</p>
        </div>
      </header>

      <div class="messaging-container">
        <!-- Composer -->
        <div class="composer-panel glass-panel">
          <header class="panel-header">
            <Send :size="20" class="text-indigo" />
            <h2>Redactar Nuevo Comunicado</h2>
          </header>

          <form class="premium-form" @submit.prevent="enviarNotificacion">
            <div class="form-group">
              <label>Título del Mensaje</label>
              <input v-model="form.titulo" type="text" placeholder="EJ: Nuevo horario de atención o ¡Promoción de fin de semana!" required />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Enviar a:</label>
                <div class="radio-targets">
                   <label class="radio-btn">
                     <input type="radio" value="todos" v-model="form.destinatarios" />
                     <div class="radio-content">
                        <Users :size="16" /> <span>Todos</span>
                     </div>
                   </label>
                   <label class="radio-btn">
                     <input type="radio" value="clientes" v-model="form.destinatarios" />
                     <div class="radio-content">
                        <User :size="16" /> <span>Clientes</span>
                     </div>
                   </label>
                   <label class="radio-btn">
                     <input type="radio" value="choferes" v-model="form.destinatarios" />
                     <div class="radio-content">
                        <Send :size="16" /> <span>Chóferes</span>
                     </div>
                   </label>
                </div>
              </div>

              <div class="form-group">
                <label>Tipo de Alerta</label>
                <select v-model="form.tipo" class="premium-select">
                   <option value="general">Mensaje General</option>
                   <option value="promocion">Promoción / Marketing</option>
                   <option value="alerta">Alerta Crítica</option>
                   <option value="sistema">Actualización de Sistema</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Cuerpo del Mensaje</label>
              <textarea v-model="form.mensaje" rows="6" class="premium-textarea" placeholder="Escribe aquí el contenido detallado de la notificación..." required></textarea>
            </div>

            <div v-if="success" class="api-success">
              <CheckCircle :size="18" /> {{ success }}
            </div>
            <div v-if="error" class="api-error">
              <AlertTriangle :size="18" /> {{ error }}
            </div>

            <button type="submit" class="btn-primary large" :disabled="loading">
              <span v-if="!loading">Enviar Notificación a Grupos</span>
              <span v-else>Enviando...</span>
            </button>
          </form>
        </div>

        <!-- Tips / Info Panel -->
        <div class="info-sidebar">
          <div class="glass-panel help-card">
            <h3>¿Cómo funcionan los comunicados?</h3>
            <ul>
              <li><strong>Alcance Total:</strong> Los mensajes llegarán a la sección de notificaciones de cada usuario en tiempo real.</li>
              <li><strong>Filtros por Rol:</strong> Puedes dirigir anuncios específicos a los chóferes (ej. cambios en rutas) o a clientes (ej. nuevos carros).</li>
              <li><strong>Responsabilidad:</strong> Los mensajes masivos no pueden eliminarse una vez enviados. Úsalos con discreción.</li>
            </ul>
          </div>
          <div class="glass-panel stats-small">
              <h4>Impacto Estimado</h4>
              <div class="stat-row">
                <span>Alcance Sugerido</span>
                <strong>{{ form.destinatarios.toUpperCase() }}</strong>
              </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { margin-bottom: 2rem; }
.subtitle { color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem; }

.messaging-container { display: grid; grid-template-columns: 1fr 320px; gap: 2rem; align-items: start; }

.composer-panel { padding: 2.5rem; border-radius: 24px; }
.panel-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 2rem; }
.panel-header h2 { font-size: 1.25rem; margin: 0; }

.premium-form { display: flex; flex-direction: column; gap: 1.5rem; }
.form-group { display: flex; flex-direction: column; gap: 0.6rem; flex: 1; }
.form-group label { font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
.form-group input, .premium-select, .premium-textarea { background: rgba(0,0,0,0.1); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.8rem 1.1rem; border-radius: 12px; outline: none; transition: border-color 0.2s; }
[data-theme="light"] .form-group input, [data-theme="light"] .premium-select, [data-theme="light"] .premium-textarea { background: white; }
.form-group input:focus { border-color: var(--accent-primary); }

.radio-targets { display: flex; gap: 0.75rem; }
.radio-btn { flex: 1; cursor: pointer; }
.radio-btn input { display: none; }
.radio-content { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.75rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 10px; font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); transition: all 0.2s; }
.radio-btn input:checked + .radio-content { background: rgba(99,102,241,0.1); border-color: var(--accent-primary); color: var(--accent-primary); }

.btn-primary.large { padding: 1.1rem; font-size: 1rem; border-radius: 14px; box-shadow: 0 10px 20px rgba(99,102,241,0.2); margin-top: 1rem; }

.api-success { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); color: #10b981; padding: 1rem; border-radius: 12px; display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }
.api-error { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #ef4444; padding: 1rem; border-radius: 12px; display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }

.info-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
.help-card { padding: 1.5rem; border-radius: 20px; }
.help-card h3 { font-size: 1rem; margin-top: 0; margin-bottom: 1rem; color: var(--text-primary); }
.help-card ul { padding-left: 1.2rem; margin: 0; display: flex; flex-direction: column; gap: 0.8rem; }
.help-card li { font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5; }

.stats-small { padding: 1.2rem; border-radius: 18px; }
.stats-small h4 { font-size: 0.8rem; text-transform: uppercase; color: var(--text-muted); margin-top: 0; margin-bottom: 1rem; }
.stat-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; }
.stat-row strong { color: var(--accent-primary); }
</style>
