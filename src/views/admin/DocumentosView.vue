<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminSidebar from '../../components/AdminSidebar.vue'
import { Search, FileCheck, FileX, Eye, ShieldCheck, ShieldAlert, User, Download, CheckCircle, XCircle } from 'lucide-vue-next'
import api from '../../api/axios'
import { useTheme } from '../../composables/useTheme'

useTheme()

const documentos = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const activeFilter = ref('false') // false (pendientes), true (verificados)
const showRejectModal = ref(false)
const selectedDoc = ref<any>(null)
const rejectionReason = ref('')

async function fetchDocs() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get(`admin/documentos/?verificado=${activeFilter.value}`)
    documentos.value = res.data.documentos ?? res.data
  } catch (e: any) {
    error.value = 'Error al cargar los documentos.'
  } finally {
    loading.value = false
  }
}

async function verifyDoc(id: number, verificado: boolean) {
  if (!verificado) {
    selectedDoc.value = documentos.value.find(d => d.id === id)
    showRejectModal.value = true
    return
  }
  
  try {
    await api.post(`admin/documentos/${id}/verificar/`, { verificado: true })
    fetchDocs()
  } catch (e: any) {
    alert('Error al verificar el documento.')
  }
}

async function confirmReject() {
  if (!rejectionReason.value) return
  try {
    await api.post(`admin/documentos/${selectedDoc.value.id}/verificar/`, {
      verificado: false,
      razon_rechazo: rejectionReason.value
    })
    showRejectModal.value = false
    rejectionReason.value = ''
    fetchDocs()
  } catch (e: any) {
    alert('Error al rechazar el documento.')
  }
}

onMounted(fetchDocs)
</script>

<template>
  <div class="dashboard-layout">
    <AdminSidebar />
    <main class="dashboard-content">
      <header class="dashboard-header">
        <div>
          <h1>Centro de Verificación</h1>
          <p class="subtitle">Valida la identidad y licencias de los usuarios del sistema</p>
        </div>
      </header>

      <div class="filter-tabs-large">
        <button :class="{ active: activeFilter === 'false' }" @click="activeFilter = 'false'; fetchDocs()">
          <ShieldAlert :size="18" /> Pendientes
        </button>
        <button :class="{ active: activeFilter === 'true' }" @click="activeFilter = 'true'; fetchDocs()">
          <ShieldCheck :size="18" /> Verificados
        </button>
      </div>

      <div v-if="error" class="api-error">{{ error }}</div>

      <div class="docs-grid">
        <div v-if="loading" class="loading-state">Cargando documentos...</div>
        <div v-else-if="documentos.length === 0" class="empty-docs">
          <FileCheck :size="48" class="text-muted" />
          <p>No se encontraron documentos {{ activeFilter === 'true' ? 'verificados' : 'pendientes' }}.</p>
        </div>
        
        <div v-for="d in documentos" :key="d.id" class="doc-card glass-panel">
          <div class="doc-header">
            <div class="user-info">
              <div class="user-avatar"><User :size="18" /></div>
              <div>
                <span class="u-name">{{ d.usuario?.nombre_completo || 'Usuario ID: ' + d.usuario }}</span>
                <span class="u-email">{{ d.usuario?.email }}</span>
              </div>
            </div>
            <span :class="['type-badge', d.verificado ? 'badge-indigo' : 'badge-neutral']">
              {{ d.tipo_documento }}
            </span>
          </div>
          
          <div class="doc-body">
            <div class="doc-meta">
              <span><strong>Documento:</strong> {{ d.nombre_documento }}</span>
              <span><strong>Subido el:</strong> {{ new Date(d.creado_en).toLocaleString() }}</span>
            </div>
            <a :href="d.url_archivo" target="_blank" class="view-btn">
              <Eye :size="16" /> Ver Documento Original
            </a>
          </div>

          <div class="doc-actions" v-if="!d.verificado">
            <button class="btn-reject" @click="verifyDoc(d.id, false)">
              <FileX :size="18" /> Rechazar
            </button>
            <button class="btn-approve" @click="verifyDoc(d.id, true)">
              <FileCheck :size="18" /> Aprobar
            </button>
          </div>
          <div v-else class="verified-status">
            <CheckCircle :size="16" /> Verificado por Administración
          </div>
        </div>
      </div>

      <!-- Reject Modal -->
      <div v-if="showRejectModal" class="modal-overlay" @click.self="showRejectModal = false">
        <div class="modal-content glass-panel" style="max-width: 450px">
          <header class="modal-header">
            <h2>Rechazar Documento</h2>
            <button class="close-btn" @click="showRejectModal = false">&times;</button>
          </header>
          <div class="form-group">
            <label>Motivo del Rechazo</label>
            <textarea v-model="rejectionReason" rows="4" class="premium-textarea" placeholder="Explica por qué el documento no es válido para que el usuario pueda corregirlo..."></textarea>
          </div>
          <div class="modal-actions">
            <button class="btn-outline" @click="showRejectModal = false">Cancelar</button>
            <button class="btn-primary danger" @click="confirmReject" :disabled="!rejectionReason">Enviar Rechazo</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-header { margin-bottom: 2rem; }
.subtitle { color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.25rem; }

.filter-tabs-large { display: flex; gap: 1rem; margin-bottom: 2rem; }
.filter-tabs-large button { background: rgba(255,255,255,0.05); border: 1px solid var(--border-color); color: var(--text-secondary); padding: 0.8rem 1.5rem; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 0.6rem; font-weight: 600; transition: all 0.2s; }
.filter-tabs-large button.active { background: var(--accent-primary); color: white; border-color: var(--accent-primary); box-shadow: 0 4px 15px rgba(99,102,241,0.3); }

.docs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem; }
.doc-card { padding: 1.5rem; border-radius: 20px; display: flex; flex-direction: column; gap: 1.2rem; }
.doc-header { display: flex; justify-content: space-between; align-items: flex-start; }
.user-info { display: flex; align-items: center; gap: 0.75rem; }
.user-avatar { width: 36px; height: 36px; background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); color: var(--accent-primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.u-name { display: block; font-weight: 600; font-size: 0.95rem; color: var(--text-primary); }
.u-email { display: block; font-size: 0.75rem; color: var(--text-muted); }

.type-badge { padding: 0.3rem 0.6rem; border-radius: 8px; font-size: 0.65rem; font-weight: 700; text-transform: uppercase; }
.badge-indigo { background: rgba(99,102,241,0.1); color: #818cf8; border: 1px solid rgba(99,102,241,0.2); }
.badge-neutral { background: rgba(148,163,184,0.1); color: #94a3b8; border: 1px solid rgba(148,163,184,0.2); }

.doc-body { display: flex; flex-direction: column; gap: 1rem; }
.doc-meta { display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.85rem; color: var(--text-secondary); }
.doc-meta strong { color: var(--text-primary); margin-right: 0.3rem; }

.view-btn { display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.7rem; background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.2); border-radius: 10px; color: var(--accent-primary); text-decoration: none; font-size: 0.85rem; font-weight: 600; transition: all 0.2s; }
.view-btn:hover { background: var(--accent-primary); color: white; }

.doc-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.btn-reject { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #ef4444; padding: 0.7rem; border-radius: 10px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.4rem; }
.btn-approve { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2); color: #10b981; padding: 0.7rem; border-radius: 10px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.4rem; }
.btn-reject:hover { background: #ef4444; color: white; }
.btn-approve:hover { background: #10b981; color: white; }

.verified-status { display: flex; align-items: center; justify-content: center; gap: 0.5rem; color: #10b981; font-weight: 600; font-size: 0.85rem; padding: 0.5rem; background: rgba(16,185,129,0.1); border-radius: 10px; }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
.modal-content { width: 90%; padding: 2rem; border-radius: 20px; }
.modal-header h2 { font-size: 1.4rem; margin: 0; color: #ef4444; }
.close-btn { background: transparent; border: none; font-size: 1.8rem; color: var(--text-muted); cursor: pointer; }
.form-group { display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1rem; }
.form-group label { font-size: 0.85rem; font-weight: 500; color: var(--text-secondary); }
.premium-textarea { background: rgba(255,255,255,0.05); border: 1px solid var(--border-color); color: var(--text-primary); padding: 0.8rem 1rem; border-radius: 12px; outline: none; font-family: inherit; }
[data-theme="light"] .premium-textarea { background: white; }
.modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
.btn-primary.danger { background: #ef4444; border-color: #ef4444; }
</style>
