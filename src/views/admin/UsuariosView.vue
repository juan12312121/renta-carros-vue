<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, Mail, Phone, ShieldCheck, ShieldAlert, Star, Edit2, Plus, Download, User, CarFront } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

useTheme()

const usuarios = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const activeFilter = ref('todos')
const showModal = ref(false)

const form = ref({ nombre: '', apellido: '', email: '', telefono: '', password: '', role: 'cliente' })
const isEditing = ref(false)
const editingId = ref<number | null>(null)

async function fetchUsuarios() {
  loading.value = true
  error.value = ''
  try {
    const params: any = {}
    if (searchQuery.value) params.search = searchQuery.value
    if (activeFilter.value !== 'todos') params.role = activeFilter.value
    const res = await api.get('admin/usuarios/', { params })
    let data = res.data.usuarios ?? res.data
    
    // Ordenar: Admins -> Choferes -> Clientes
    const roleOrder: Record<string, number> = { 'admin': 1, 'chofer': 2, 'cliente': 3 }
    data.sort((a: any, b: any) => {
      const orderA = roleOrder[a.role] || 4
      const orderB = roleOrder[b.role] || 4
      if (orderA !== orderB) return orderA - orderB
      return (a.nombre || '').localeCompare(b.nombre || '')
    })
    
    usuarios.value = data
  } catch (e: any) {
    error.value = e.response?.data?.error ?? 'Error al cargar usuarios.'
  } finally {
    loading.value = false
  }
}

function setFilter(f: string) {
  activeFilter.value = f
  fetchUsuarios()
}

onMounted(fetchUsuarios)

const getTypeColor = (role: string) => {
  switch (role) {
    case 'admin': return 'badge-rose'
    case 'chofer': return 'badge-violet'
    case 'cliente': return 'badge-indigo'
    default: return 'badge-neutral'
  }
}

async function guardarUsuario() {
  error.value = ''
  try {
    if (isEditing.value && editingId.value) {
      await api.patch(`admin/usuarios/${editingId.value}/`, form.value)
    } else {
      await api.post('admin/usuarios/', form.value)
    }
    showModal.value = false
    resetForm()
    fetchUsuarios()
  } catch (e: any) {
    error.value = e.response?.data?.error || 'Error al guardar usuario. Verifica los datos.'
  }
}

function openEditModal(usuario: any) {
  isEditing.value = true
  editingId.value = usuario.id
  form.value = {
    nombre: usuario.nombre || '',
    apellido: usuario.apellido || '',
    email: usuario.email || '',
    telefono: usuario.telefono || '',
    password: '', // No cargamos la contraseña por seguridad
    role: usuario.role || 'cliente'
  }
  showModal.value = true
}

function openAddModal() {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

function resetForm() {
  form.value = { nombre: '', apellido: '', email: '', telefono: '', password: '', role: 'cliente' }
}

function exportToPDF() {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Reporte de Usuarios - Rent-A-Car', 14, 20)
  
  doc.setFontSize(10)
  doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 28)

  const tableData = usuarios.value.map(u => [
    u.id,
    u.nombre_completo || u.nombre + ' ' + (u.apellido || ''),
    u.role.toUpperCase(),
    u.email,
    u.verificado ? 'SÍ' : 'NO',
    u.nivel_usuario || '—'
  ])

  autoTable(doc, {
    startY: 35,
    head: [['ID', 'Nombre', 'Rol', 'Email', 'Verificado', 'Nivel']],
    body: tableData,
    headStyles: { fillColor: [79, 70, 229] }
  })

  doc.save(`reporte-usuarios-${new Date().toISOString().split('T')[0]}.pdf`)
}
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Gestión de Usuarios</h1>
          <p class="subtitle">Administra clientes, chóferes y permisos del sistema</p>
        </div>
        <div class="quick-actions" style="display:flex;gap:1rem">
          <button class="btn-outline" @click="exportToPDF" :disabled="usuarios.length === 0">
            <Download :size="18" style="margin-right:0.5rem" /> Exportar PDF
          </button>
          <button class="btn-primary" @click="openAddModal">
            <Plus :size="18" style="margin-right:0.5rem" /> Añadir Usuario
          </button>
        </div>
      </header>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="glass-panel table-container">
        <div class="table-toolbar">
          <div class="search-box">
            <Search :size="18" class="search-icon" />
            <input v-model="searchQuery" @input="fetchUsuarios" type="text" placeholder="Buscar por nombre o email..." />
          </div>
          <div class="filter-group">
            <button :class="['btn-filter', activeFilter === 'todos' && 'active']" @click="setFilter('todos')">Todos</button>
            <button :class="['btn-filter', activeFilter === 'cliente' && 'active']" @click="setFilter('cliente')">Clientes</button>
            <button :class="['btn-filter', activeFilter === 'chofer' && 'active']" @click="setFilter('chofer')">Chóferes</button>
            <button :class="['btn-filter', activeFilter === 'admin' && 'active']" @click="setFilter('admin')">Admin</button>
          </div>
        </div>

        <div class="table-wrapper">
          <div v-if="loading" class="loading-state">Cargando usuarios...</div>
          <table v-else class="premium-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Contacto</th>
                <th>Nivel / Rating</th>
                <th>Verificado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in usuarios" :key="u.id">
                <td>
                  <div class="user-info">
                    <div class="user-avatar">{{ (u.nombre || u.username || '?').charAt(0).toUpperCase() }}</div>
                    <div>
                      <span class="u-name">{{ u.nombre_completo || u.nombre + ' ' + (u.apellido || '') }}</span>
                      <span class="u-id">ID: #{{ String(u.id).padStart(4,'0') }}</span>
                    </div>
                  </div>
                </td>
                <td><span :class="['type-badge', getTypeColor(u.role)]">{{ u.role }}</span></td>
                <td>
                  <div class="contact-info">
                    <span><Mail :size="12" /> {{ u.email }}</span>
                    <span v-if="u.telefono"><Phone :size="12" /> {{ u.telefono }}</span>
                  </div>
                </td>
                <td>
                  <span v-if="u.role === 'chofer'" class="rating-info">
                    <Star :size="14" class="star" /> {{ u.calificacion_chofer ?? '—' }}
                  </span>
                  <span v-else class="nivel-info">{{ u.nivel_usuario ?? '—' }}</span>
                </td>
                <td>
                  <div :class="['status-k', u.verificado ? 'status-success' : 'status-warning']">
                    <ShieldCheck v-if="u.verificado" :size="16" />
                    <ShieldAlert v-else :size="16" />
                    <span>{{ u.verificado ? 'Verificado' : 'Pendiente' }}</span>
                  </div>
                </td>
                <td class="text-right">
                  <button class="action-btn" @click="openEditModal(u)"><Edit2 :size="15" /></button>
                </td>
              </tr>
              <tr v-if="usuarios.length === 0 && !loading">
                <td colspan="6" class="empty-row">No se encontraron usuarios.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal -->
      <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
        <div class="modal-content glass-panel">
          <header class="modal-header">
            <div>
              <h2>{{ isEditing ? 'Editar Usuario' : 'Registrar Personal' }}</h2>
              <p class="modal-subtitle">{{ isEditing ? 'Actualiza la información del perfil' : 'Registro exclusivo para Administradores y Chóferes' }}</p>
            </div>
            <button class="close-btn" @click="showModal = false">&times;</button>
          </header>
          <form class="premium-form" @submit.prevent="guardarUsuario">
            <div class="form-row">
              <div class="form-group"><label>Nombre</label><input v-model="form.nombre" type="text" required /></div>
              <div class="form-group"><label>Apellido</label><input v-model="form.apellido" type="text" required /></div>
            </div>
            <div class="form-group"><label>Email</label><input v-model="form.email" type="email" required /></div>
            <div class="form-row">
              <div class="form-group"><label>Teléfono</label><input v-model="form.telefono" type="text" /></div>
              <div class="form-group">
                <label>Rol del Usuario</label>
                <select v-model="form.role" class="premium-select role-highlight">
                  <option value="cliente">Cliente Estándar</option>
                  <option value="chofer">Chófer Verificado</option>
                  <option value="admin">Administrador del Sistema</option>
                </select>
              </div>
            </div>
            <div class="form-group" v-if="!isEditing"><label>Contraseña Temporal</label><input v-model="form.password" type="password" required /></div>
            <div class="modal-actions">
              <button type="button" class="btn-outline" @click="showModal = false">Cancelar</button>
              <button type="submit" class="btn-primary">{{ isEditing ? 'Actualizar' : 'Crear Cuenta' }}</button>
            </div>
          </form>
        </div>
      </div>

    </main>
  </div>
</template>

<style scoped>
.dashboard-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
.subtitle { color:var(--text-secondary); font-size:0.875rem; margin-top:0.25rem; }
.api-error { background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); color:#ef4444; padding:0.75rem 1rem; border-radius:10px; margin-bottom:1rem; font-size:0.85rem; }
.loading-state { padding:3rem; text-align:center; color:var(--text-muted); }
.empty-row { text-align:center; color:var(--text-muted); padding:2rem; }
.btn-primary:hover { transform:translateY(-2px); }
.table-container { display:flex; flex-direction:column; overflow:hidden; }
.table-toolbar { display:flex; justify-content:space-between; align-items:center; padding:1.5rem; border-bottom:1px solid var(--border-color); gap:1rem; flex-wrap:wrap; }
.search-box { position:relative; flex:1; min-width:220px; max-width:360px; }
.search-icon { position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:var(--text-muted); }
.search-box input { width:100%; box-sizing:border-box; background:rgba(0,0,0,0.1); border:1px solid var(--border-color); color:var(--text-primary); padding:0.7rem 1rem 0.7rem 2.8rem; border-radius:10px; outline:none; font-family:inherit; }
[data-theme="light"] .search-box input { background:rgba(255,255,255,0.5); }
.filter-group { display:flex; gap:0.5rem; background:rgba(0,0,0,0.1); padding:0.25rem; border-radius:12px; border:1px solid var(--border-color); }
[data-theme="light"] .filter-group { background:rgba(255,255,255,0.3); }
.btn-filter { background:transparent; border:none; color:var(--text-secondary); padding:0.4rem 0.9rem; border-radius:8px; font-weight:500; cursor:pointer; transition:all 0.2s; }
.btn-filter.active { background:var(--bg-surface); color:var(--text-primary); }
.table-wrapper { overflow-x:auto; }
.premium-table { width:100%; border-collapse:collapse; text-align:left; }
.premium-table th { padding:1rem 1.5rem; color:var(--text-muted); font-weight:600; font-size:0.75rem; text-transform:uppercase; letter-spacing:0.05em; border-bottom:1px solid var(--border-color); }
.premium-table td { padding:1rem 1.5rem; vertical-align:middle; border-bottom:1px solid rgba(255,255,255,0.03); }
[data-theme="light"] .premium-table td { border-bottom:1px solid rgba(0,0,0,0.04); }
.premium-table tbody tr:hover td { background:rgba(99,102,241,0.03); }
.user-info { display:flex; align-items:center; gap:0.75rem; }
.user-avatar { width:40px; height:40px; border-radius:50%; background:linear-gradient(135deg,var(--bg-surface),rgba(255,255,255,0.05)); border:1px solid var(--border-color); color:var(--text-primary); font-weight:700; font-size:1.1rem; display:flex; align-items:center; justify-content:center; }
.u-name { display:block; font-weight:600; color:var(--text-primary); }
.u-id { display:block; font-size:0.75rem; color:var(--text-muted); }
.type-badge { display:inline-flex; padding:0.3rem 0.75rem; border-radius:20px; font-size:0.7rem; font-weight:700; text-transform:uppercase; }
.badge-indigo { background:rgba(99,102,241,0.1); color:#818cf8; border:1px solid rgba(99,102,241,0.2); }
.badge-violet { background:rgba(139,92,246,0.1); color:#a78bfa; border:1px solid rgba(139,92,246,0.2); }
.badge-rose { background:rgba(244,63,94,0.1); color:#fb7185; border:1px solid rgba(244,63,94,0.2); }
.badge-neutral { background:rgba(148,163,184,0.1); color:#94a3b8; border:1px solid rgba(148,163,184,0.2); }
.contact-info { display:flex; flex-direction:column; gap:0.3rem; }
.contact-info span { display:flex; align-items:center; gap:0.4rem; font-size:0.8rem; color:var(--text-secondary); }
.rating-info { display:flex; align-items:center; gap:0.3rem; font-size:0.85rem; color:var(--text-secondary); }
.star { color:#f59e0b; }
.nivel-info { font-size:0.85rem; color:var(--text-secondary); text-transform:capitalize; }
.status-k { display:flex; align-items:center; gap:0.4rem; font-size:0.85rem; font-weight:500; }
.status-success { color:#10b981; }
.status-warning { color:#f59e0b; }
.text-right { text-align:right; }
.action-btn { background:transparent; border:1px solid transparent; color:var(--text-secondary); width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s; }
.action-btn:hover { background:rgba(255,255,255,0.1); color:var(--text-primary); }
/* Modal */
.modal-overlay { position:fixed; top:0;left:0;right:0;bottom:0; background:rgba(0,0,0,0.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:100; }
.modal-content { width:100%; max-width:500px; padding:2rem; border-radius:20px; box-shadow:0 25px 50px rgba(0,0,0,0.25); background:var(--bg-surface); border:1px solid var(--border-color); }
.modal-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; }
.modal-header h2 { font-size:1.4rem; margin:0; }
.close-btn { background:transparent; border:none; font-size:1.8rem; color:var(--text-muted); cursor:pointer; }
.premium-form { display:flex; flex-direction:column; gap:1rem; }
.form-row { display:flex; gap:1rem; }
.form-group { display:flex; flex-direction:column; gap:0.4rem; flex:1; }
.form-group label { font-size:0.82rem; font-weight:500; color:var(--text-secondary); }
.premium-form input, .premium-select { background:rgba(0,0,0,0.1); border:1px solid var(--border-color); color:var(--text-primary); padding:0.75rem 1rem; border-radius:10px; outline:none; font-family:inherit; width:100%; box-sizing:border-box; }
[data-theme="light"] .premium-form input, [data-theme="light"] .premium-select { background:rgba(255,255,255,0.5); }
.premium-select option { background:var(--bg-surface); }
.role-highlight { border-color:var(--accent-primary); background:rgba(99,102,241,0.05); font-weight:600; }
.modal-subtitle { font-size:0.8rem; color:var(--text-secondary); margin:0; }
.modal-actions { display:flex; justify-content:flex-end; gap:1rem; margin-top:0.5rem; padding-top:1.25rem; border-top:1px solid var(--border-color); }
</style>
