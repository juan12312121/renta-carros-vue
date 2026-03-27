<script setup lang="ts">
import { ref } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Bell, Info, AlertTriangle, CheckCircle, Package } from 'lucide-vue-next'
import { useTheme } from '../../composables/useTheme'

useTheme()

const notifications = ref([
  { id: 1, title: 'Nueva Reserva #1209', message: 'Juan Pérez ha reservado un Tesla Model 3 para el 15/04.', type: 'info', time: 'Hace 5 min', unread: true },
  { id: 2, title: 'Pago Verificado', message: 'El pago de la renta #1205 ha sido procesado correctamente.', type: 'success', time: 'Hace 2 horas', unread: false },
  { id: 3, title: 'Alerta de Mantenimiento', message: 'El Vehículo Toyota Corolla (ABC-123) requiere cambio de aceite.', type: 'warning', time: 'Hace 1 día', unread: false },
  { id: 4, title: 'Nuevo Chófer Registrado', message: 'Carlos Ruiz ha completado su registro y espera aprobación.', type: 'info', time: 'Hace 2 días', unread: false },
])

const markAllRead = () => {
  notifications.value.forEach(n => n.unread = false)
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Centro de Notificaciones</h1>
          <p class="subtitle">Mantente al tanto de la actividad del sistema</p>
        </div>
        <button class="btn-outline" @click="markAllRead">Marcar todas como leídas</button>
      </header>

      <div class="glass-panel notifications-container">
        <div v-for="n in notifications" :key="n.id" :class="['notif-item', n.unread && 'unread']">
          <div :class="['notif-icon', n.type]">
            <CheckCircle v-if="n.type === 'success'" />
            <AlertTriangle v-else-if="n.type === 'warning'" />
            <Info v-else />
          </div>
          <div class="notif-content">
            <div class="notif-header">
              <h3>{{ n.title }}</h3>
              <span class="notif-time">{{ n.time }}</span>
            </div>
            <p>{{ n.message }}</p>
          </div>
          <div v-if="n.unread" class="unread-dot"></div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.notifications-container { display: flex; flex-direction: column; overflow: hidden; }
.notif-item { display: flex; gap: 1.5rem; padding: 1.5rem; border-bottom: 1px solid var(--border-color); transition: background 0.2s; position: relative; cursor: pointer; }
.notif-item:last-child { border-bottom: none; }
.notif-item:hover { background: rgba(99, 102, 241, 0.05); }
.notif-item.unread { background: rgba(99, 102, 241, 0.02); }

.notif-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.notif-icon.info { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
.notif-icon.success { background: rgba(16, 185, 129, 0.1); color: #10b981; }
.notif-icon.warning { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

.notif-content { flex: 1; }
.notif-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
.notif-header h3 { font-size: 1rem; margin: 0; color: var(--text-primary); }
.notif-time { font-size: 0.75rem; color: var(--text-muted); }
.notif-content p { font-size: 0.9rem; color: var(--text-secondary); margin: 0; line-height: 1.4; }

.unread-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-primary); position: absolute; right: 1.5rem; top: 50%; transform: translateY(-50%); box-shadow: 0 0 10px var(--accent-glow); }
</style>
