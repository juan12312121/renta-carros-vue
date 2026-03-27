<script setup lang="ts">
import { ref } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { User, Shield, Bell, Moon, Sun, Monitor } from 'lucide-vue-next'
import { useTheme } from '../../composables/useTheme'

const { isDark, toggleTheme } = useTheme()

const admin = ref({
  nombre: 'Admin Principal',
  email: 'admin@rentacarros.com',
  telefono: '+1 (555) 000-1111'
})

const config = ref({
  notificaciones_email: true,
  alerta_reservas: true,
  mantenimiento_auto: true
})

const saveProfile = () => {
  alert('Perfil guardado correctamente (Demostración)')
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Configuración del Sistema</h1>
          <p class="subtitle">Gestiona tu perfil y preferencias administrativas</p>
        </div>
      </header>

      <div class="settings-grid">
        <section class="glass-panel profile-section">
          <header class="section-header">
            <User :size="20" />
            <h2>Perfil de Administrador</h2>
          </header>
          <div class="premium-form">
            <div class="form-group">
              <label>Nombre Completo</label>
              <input v-model="admin.nombre" type="text" placeholder="Tu nombre" />
            </div>
            <div class="form-group">
              <label>Correo Electrónico</label>
              <input v-model="admin.email" type="email" placeholder="admin@ejemplo.com" />
            </div>
            <div class="form-group">
              <label>Teléfono</label>
              <input v-model="admin.telefono" type="text" />
            </div>
            <button class="btn-primary" @click="saveProfile">Guardar Cambios</button>
          </div>
        </section>

        <div class="sidebar-settings">
          <section class="glass-panel privacy-section">
            <header class="section-header">
              <Shield :size="20" />
              <h2>Seguridad</h2>
            </header>
            <div class="premium-form">
              <button class="btn-outline" style="width:100%">Cambiar Contraseña</button>
              <button class="btn-outline" style="width:100%; margin-top:0.5rem">Ver Log de Accesos</button>
            </div>
          </section>

          <section class="glass-panel preferences-section">
            <header class="section-header">
              <Bell :size="20" />
              <h2>Preferencias</h2>
            </header>
            <div class="pref-list">
              <div class="pref-item">
                <input type="checkbox" v-model="config.notificaciones_email" />
                <span>Notificaciones por Email</span>
              </div>
              <div class="pref-item">
                <input type="checkbox" v-model="config.alerta_reservas" />
                <span>Alertas de Nuevas Reservas</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.settings-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1.5rem; }
.section-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; color: var(--accent-primary); }
.section-header h2 { font-size: 1.1rem; margin: 0; color: var(--text-primary); }
.profile-section { padding: 2rem; }
.sidebar-settings { display: flex; flex-direction: column; gap: 1.5rem; }
.theme-section, .privacy-section, .preferences-section { padding: 1.5rem; }

.premium-form { display: flex; flex-direction: column; gap: 1rem; }
.form-group { display: flex; flex-direction: column; gap: 0.5rem; }
.form-group label { font-size: 0.85rem; color: var(--text-secondary); }
.premium-form input { background: rgba(0,0,0,0.1); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.75rem 1rem; border-radius: 10px; }
[data-theme="light"] .premium-form input { background: rgba(255,255,255,0.5); }

.theme-toggle-row { display: flex; justify-content: space-between; align-items: center; }
.toggle-btn { width: 50px; height: 26px; border-radius: 20px; background: var(--bg-surface); border: 1px solid var(--border-color); cursor: pointer; position: relative; transition: all 0.3s; }
.toggle-btn.active { background: var(--accent-primary); border-color: var(--accent-primary); }
.toggle-circle { width: 20px; height: 20px; border-radius: 50%; background: white; position: absolute; left: 2px; top: 2px; transition: all 0.3s; }
.toggle-btn.active .toggle-circle { left: calc(100% - 22px); }

.pref-list { display: flex; flex-direction: column; gap: 1rem; }
.pref-item { display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; color: var(--text-secondary); }
.pref-item input { width: 18px; height: 18px; cursor: pointer; }
</style>
