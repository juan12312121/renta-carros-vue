import { createRouter, createWebHistory } from 'vue-router'
import { isTokenExpired, forceLogout } from '../api/axios'

const router = createRouter({
  history: createWebHistory(),
// ...
  routes: [
    // --- CLIENT ROUTES ---
    {
      path: '/',
      name: 'home',
      component: () => import('../views/client/HomeView.vue'),
      meta: { public: true }
    },
    {
      path: '/ofertas',
      name: 'ofertas',
      component: () => import('../views/client/OfertasView.vue'),
      meta: { public: true }
    },
    {
      path: '/nosotros',
      name: 'nosotros',
      component: () => import('../views/client/NosotrosView.vue'),
      meta: { public: true }
    },
    {
      path: '/vehiculos',
      name: 'vehiculos',
      component: () => import('../views/client/CatalogoView.vue'),
      meta: { public: true }
    },
    {
      path: '/vehiculo/:id',
      name: 'vehiculo-detalle',
      component: () => import('../views/client/VehicleDetailView.vue'),
      meta: { public: true }
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('../views/client/RegistroView.vue'),
      meta: { public: true }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { public: true }
    },
    {
      path: '/perfil',
      name: 'cliente-perfil',
      component: () => import('../views/client/ProfileView.vue'),
    },
    {
      path: '/mis-rentas',
      name: 'mis-rentas',
      redirect: { path: '/perfil', query: { tab: 'rentas' } }
    },
    {
      path: '/reservar/:id',
      name: 'cliente-reservar',
      redirect: to => ({ path: `/vehiculo/${to.params.id}`, hash: '#booking-section' }),
    },
    {
      path: '/facturas',
      name: 'facturas',
      component: () => import('../views/client/FacturasView.vue')
    },

    // --- ADMIN ROUTES ---
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: () => import('../views/admin/Dashboard.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/finanzas',
      name: 'admin-finanzas',
      component: () => import('../views/admin/FinanzasView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/reservas',
      name: 'admin-reservas',
      component: () => import('../views/admin/ReservasView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/usuarios',
      name: 'admin-usuarios',
      component: () => import('../views/admin/UsuariosView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/vehiculos',
      name: 'admin-vehiculos',
      component: () => import('../views/admin/VehiculosView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/notificaciones',
      name: 'admin-notificaciones',
      component: () => import('../views/admin/NotificacionesView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/configuracion',
      name: 'admin-configuracion',
      component: () => import('../views/admin/ConfiguracionView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/mantenimiento',
      name: 'admin-mantenimiento',
      component: () => import('../views/admin/MantenimientoView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/promociones',
      name: 'admin-promociones',
      component: () => import('../views/admin/PromocionesView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/verificion', // Note: Sidebar uses 'verificacion'
      name: 'admin-verificacion',
      component: () => import('../views/admin/DocumentosView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/auditoria',
      name: 'admin-auditoria',
      component: () => import('../views/admin/AuditoriaView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/soporte',
      name: 'admin-soporte',
      component: () => import('../views/admin/SoporteView.vue'),
      meta: { role: 'admin' }
    },
    {
      path: '/admin/mensajeria',
      name: 'admin-mensajeria',
      component: () => import('../views/admin/MensajeriaView.vue'),
      meta: { role: 'admin' }
    },
  ]
})

// Navigation guard — redirect to /login if no token or wrong role
router.beforeEach((to, _from) => {
  const token = localStorage.getItem('rentacarros-token')
  const role = localStorage.getItem('rentacarros-role')

  // Prevent entering with an expired token
  if (token && isTokenExpired(token)) {
    console.log('[ROUTER] Token expired. Removing and redirecting...')
    forceLogout()
    if (!to.meta.public) return '/login'
  }

  // 1. If the route is NOT public and there's no token, go to login
  if (!to.meta.public && !token) {
    return '/login'
  }

  // 2. If the route requires 'admin' role but user is NOT admin
  if (to.meta.role === 'admin' && role !== 'admin') {
    // Clear token if we want to force re-login or just kick them
    return '/login'
  }

  return true
})

export default router
