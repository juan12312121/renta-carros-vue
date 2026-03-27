<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Car, User, LogOut, Menu, X, Bell, 
  Sun, Moon, FileText, Heart, Briefcase
} from 'lucide-vue-next'
import { useTheme } from '../composables/useTheme'

const { isDark, toggleTheme } = useTheme()
const router = useRouter()
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)
const isUserMenuOpen = ref(false)
const token = ref(localStorage.getItem('rentacarros-token'))
const userRole = ref(localStorage.getItem('rentacarros-role'))

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

function logout() {
  localStorage.removeItem('rentacarros-token')
  localStorage.removeItem('rentacarros-refresh')
  localStorage.removeItem('rentacarros-role')
  token.value = null
  router.push('/login')
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <nav :class="['client-navbar', (isScrolled || isMobileMenuOpen) && 'scrolled']">
    <div class="nav-container">
      <!-- Logo -->
      <router-link to="/" class="nav-logo">
        <div class="logo-icon">
          <Car :size="24" />
        </div>
        <span class="logo-text">Rent<span>A</span>Car</span>
      </router-link>

      <!-- Desktop Links -->
      <div class="nav-links">
        <router-link to="/" exact-active-class="active">Inicio</router-link>
        <router-link to="/vehiculos" active-class="active">Explorar</router-link>
        <router-link to="/ofertas" active-class="active">Ofertas</router-link>
        <router-link to="/nosotros" active-class="active">Nosotros</router-link>
        <router-link v-if="userRole === 'admin'" to="/admin/dashboard" class="admin-badge">Panel Admin</router-link>
      </div>

      <!-- Right Actions -->
      <div class="nav-actions">
        <button @click="toggleTheme" class="theme-toggle-btn" :title="isDark ? 'Modo Claro' : 'Modo Oscuro'">
          <Sun v-if="isDark" :size="20" />
          <Moon v-else :size="20" />
        </button>

        <template v-if="token">
          <button class="action-icon-btn">
            <Bell :size="20" />
            <span class="badge"></span>
          </button>
          
          <div class="user-profile-wrap">
            <button @click="isUserMenuOpen = !isUserMenuOpen" class="profile-trigger">
              <div class="avatar-placeholder">
                <User :size="18" />
              </div>
              <span class="user-name">Mi Cuenta</span>
            </button>
            
            <div v-if="isUserMenuOpen" class="user-dropdown glass-panel shadow-xl" @click="isUserMenuOpen = false">
              <router-link to="/perfil" class="dropdown-item">
                <User :size="16" /> Ver Perfil
              </router-link>
              <router-link to="/mis-rentas" class="dropdown-item">
                <Briefcase :size="16" /> Mis Rentas
              </router-link>
              <router-link to="/favoritos" class="dropdown-item">
                <Heart :size="16" /> Favoritos
              </router-link>
              <router-link to="/facturas" class="dropdown-item">
                <FileText :size="16" /> Mis Facturas
              </router-link>
              <div class="dropdown-divider"></div>
              <button @click="logout" class="dropdown-item logout-item">
                <LogOut :size="16" /> Cerrar Sesión
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <router-link to="/login" class="btn-login">Iniciar Sesión</router-link>
          <router-link to="/registro" class="btn-register">Registrarse</router-link>
        </template>

        <!-- Mobile Toggle -->
        <button class="mobile-toggle" @click="isMobileMenuOpen = !isMobileMenuOpen">
          <Menu v-if="!isMobileMenuOpen" :size="24" />
          <X v-else :size="24" />
        </button>
      </div>
    </div>

    <!-- Mobile Menu Overlay -->
    <Transition name="slide-fade">
      <div v-if="isMobileMenuOpen" class="mobile-menu-overlay glass-panel">
        <div class="mobile-links">
          <router-link @click="isMobileMenuOpen = false" to="/">Inicio</router-link>
          <router-link @click="isMobileMenuOpen = false" to="/vehiculos">Explorar Vehículos</router-link>
          <router-link @click="isMobileMenuOpen = false" to="/ofertas">Ofertas Especiales</router-link>
          <router-link @click="isMobileMenuOpen = false" to="/nosotros">Sobre Nosotros</router-link>
          <div class="mobile-divider"></div>
          <template v-if="token">
            <router-link @click="isMobileMenuOpen = false" to="/perfil">Mi Perfil</router-link>
            <router-link @click="isMobileMenuOpen = false" to="/mis-rentas">Mis Reservaciones</router-link>
            <button @click="logout" class="mobile-logout">Cerrar Sesión</button>
          </template>
          <template v-else>
            <router-link @click="isMobileMenuOpen = false" to="/login" class="mobile-btn-primary">Entrar</router-link>
          </template>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.client-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 80px;
  z-index: 1000;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  background: transparent;
}

.client-navbar.scrolled {
  height: 70px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.nav-container {
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Logo */
.nav-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}

.logo-icon {
  width: 40px;
  height: 40px;
  background: var(--accent-primary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.logo-text span { color: var(--accent-primary); }

/* Links */
.nav-links {
  display: flex;
  gap: 2rem;
  align-items: center;
}

.nav-links a {
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.nav-links a:hover, .nav-links a.active {
  color: var(--text-primary);
}

.admin-badge {
  background: rgba(99, 102, 241, 0.2);
  color: #818cf8 !important;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem !important;
  font-weight: 700 !important;
  border: 1px solid rgba(99, 102, 241, 0.3);
}

/* Actions */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.theme-toggle-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.theme-toggle-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--accent-primary);
}

[data-theme="dark"] .theme-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.05);
}

.action-icon-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  position: relative;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.action-icon-btn:hover { background: rgba(0, 0, 0, 0.05); color: var(--text-primary); }

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
  border: 2px solid white;
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.05);
  padding: 0.4rem 1rem 0.4rem 0.4rem;
  border-radius: 30px;
  cursor: pointer;
  color: var(--text-primary);
  transition: all 0.2s;
}

.profile-trigger:hover { background: rgba(0, 0, 0, 0.05); border-color: rgba(0, 0, 0, 0.1); }

.avatar-placeholder {
  width: 32px;
  height: 32px;
  background: #e2e8f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.user-name { font-size: 0.85rem; font-weight: 600; }

.user-profile-wrap { position: relative; }

.user-dropdown {
  position: absolute;
  top: calc(100% + 1rem);
  right: 0;
  width: 200px;
  background: white;
  border-radius: 12px;
  padding: 0.5rem;
  z-index: 1010;
  border: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.85rem;
  border-radius: 8px;
  transition: all 0.2s;
  width: 100%;
  border: none;
  background: transparent;
  cursor: pointer;
}

.dropdown-item:hover { background: rgba(0, 0, 0, 0.03); color: var(--text-primary); }
.dropdown-divider { height: 1px; background: rgba(0, 0, 0, 0.05); margin: 0.5rem; }
.logout-item:hover { color: #ef4444; background: rgba(239, 68, 68, 0.05) !important; }

/* Auth Buttons */
.btn-login { color: var(--text-primary); text-decoration: none; font-size: 0.9rem; font-weight: 600; }
.btn-register { background: var(--accent-primary); color: white; text-decoration: none; padding: 0.6rem 1.2rem; border-radius: 10px; font-size: 0.9rem; font-weight: 600; transition: all 0.2s; }
.btn-register:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4); }

/* Mobile Menu */
.mobile-toggle { display: none; background: transparent; border: none; color: var(--text-primary); cursor: pointer; }
.mobile-menu-overlay { display: none; }

@media (max-width: 900px) {
  .nav-links { display: none; }
  .mobile-toggle { display: block; }
  .mobile-menu-overlay {
    display: block;
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    height: calc(100vh - 70px);
    background: white;
    padding: 2rem;
    z-index: 999;
  }
  .mobile-links { display: flex; flex-direction: column; gap: 1.5rem; }
  .mobile-links a { color: var(--text-primary); text-decoration: none; font-size: 1.25rem; font-weight: 600; }
  .mobile-divider { height: 1px; background: rgba(0, 0, 0, 0.05); }
  .mobile-logout { background: transparent; border: none; color: #ef4444; font-size: 1.25rem; font-weight: 600; text-align: left; cursor: pointer; padding: 0; }
}

/* Animations */
.slide-fade-enter-active { transition: all 0.3s ease-out; }
.slide-fade-leave-active { transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1); }
.slide-fade-enter-from, .slide-fade-leave-to { transform: translateY(-20px); opacity: 0; }
</style>
