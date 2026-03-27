<script setup lang="ts">
import { useRouter } from 'vue-router'
import { 
  LayoutDashboard, 
  Users, 
  CarFront, 
  CalendarDays, 
  CreditCard,
  Settings,
  LogOut,
  Bell,
  Wrench,
  LifeBuoy,
  Send,
  Sun,
  Moon,
  TicketPercent,
  ShieldCheck,
  Activity
} from 'lucide-vue-next'
import { useTheme } from '../composables/useTheme'

const { isDark, toggleTheme } = useTheme()
const router = useRouter()

function logout() {
  localStorage.removeItem('rentacarros-token')
  localStorage.removeItem('rentacarros-refresh')
  localStorage.removeItem('rentacarros-role')
  router.push('/login')
}
</script>

<template>
  <aside class="sidebar glass-panel">
    <div class="sidebar-header">
      <div class="logo-circle">
        <CarFront :size="22" color="white" />
      </div>
      <h2>Rent-A-Car</h2>
    </div>

    <nav class="sidebar-nav custom-scroll">
      <!-- PRINCIPAL -->
      <div class="nav-section">
        <span class="section-label">Principal</span>
        <ul>
          <li>
            <router-link to="/admin/dashboard" exact-active-class="active">
              <LayoutDashboard :size="18" />
              <span>Dashboard</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/usuarios" active-class="active">
              <Users :size="18" />
              <span>Usuarios</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/vehiculos" active-class="active">
              <CarFront :size="18" />
              <span>Vehículos</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- OPERACIONES -->
      <div class="nav-section">
        <span class="section-label">Operaciones</span>
        <ul>
          <li>
            <router-link to="/admin/reservas" active-class="active">
              <CalendarDays :size="18" />
              <span>Reservas</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/finanzas" active-class="active">
              <CreditCard :size="18" />
              <span>Finanzas</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/mantenimiento" active-class="active">
              <Wrench :size="18" />
              <span>Taller / Mecánico</span>
            </router-link>
          </li>
        </ul>
      </div>

      <!-- SERVICIOS -->
      <div class="nav-section">
        <span class="section-label">Administración</span>
        <ul>
          <li>
            <router-link to="/admin/soporte" active-class="active">
              <LifeBuoy :size="18" />
              <span>Soporte</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/promociones" active-class="active">
              <TicketPercent :size="18" />
              <span>Promociones</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/verificacion" active-class="active">
              <ShieldCheck :size="18" />
              <span>Verificación</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/mensajeria" active-class="active">
              <Send :size="18" />
              <span>Mensajería</span>
            </router-link>
          </li>
          <li>
            <router-link to="/admin/auditoria" active-class="active">
              <Activity :size="18" />
              <span>Auditoría</span>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <div class="sidebar-footer">
      <div class="footer-nav">
        <router-link to="/admin/notificaciones" active-class="active" class="footer-link">
          <Bell :size="18" />
        </router-link>
        <router-link to="/admin/configuracion" active-class="active" class="footer-link">
          <Settings :size="18" />
        </router-link>
        <button @click="toggleTheme" class="footer-link theme-btn-mini" :title="isDark ? 'Modo Claro' : 'Modo Oscuro'">
          <Moon v-if="!isDark" :size="18" />
          <Sun v-else :size="18" />
        </button>
        <button @click="logout" class="footer-link logout-btn" title="Cerrar Sesión">
          <LogOut :size="18" />
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 250px;
  height: calc(100vh - 2rem);
  margin: 1rem;
  display: flex;
  flex-direction: column;
  border-radius: 24px;
  background: var(--glass-bg);
  overflow: hidden;
}

.sidebar-header {
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid var(--glass-border);
}

.logo-circle {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--accent-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.sidebar-header h2 {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.02em;
}

.sidebar-nav {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
}

.nav-section {
  margin-bottom: 1.25rem;
}

.section-label {
  display: block;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.1em;
  margin: 0.5rem 0.75rem 0.5rem;
}

ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

li a {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}

li a:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}

li a.active {
  background: rgba(99, 102, 241, 0.1);
  color: var(--accent-primary);
  font-weight: 600;
}

/* Footer redesign */
.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid var(--glass-border);
}

.footer-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(0,0,0,0.1);
  padding: 0.5rem;
  border-radius: 12px;
}
[data-theme="light"] .footer-nav { background: rgba(255,255,255,0.3); }

.footer-link {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: var(--text-secondary);
  transition: all 0.2s;
  border: none;
  background: transparent;
  cursor: pointer;
}

.footer-link:hover { background: rgba(255,255,255,0.05); color: var(--text-primary); }
.footer-link.active { background: var(--accent-primary); color: white; }
.logout-btn:hover { color: #ef4444; background: rgba(239, 68, 68, 0.1); }

/* Custom Scrollbar */
.custom-scroll::-webkit-scrollbar { width: 4px; }
.custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
</style>
