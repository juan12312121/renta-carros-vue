<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import ClientNavbar from "../../components/ClientNavbar.vue";
import ClientFooter from "../../components/ClientFooter.vue";
import {
  User,
  Briefcase,
  FileText,
  LifeBuoy,
  Settings,
  LogOut,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  ChevronRight,
  Upload,
  AlertCircle,
  CheckCircle2,
  Send,
  Tag,
  Plus,
  CarFront,
  ArrowRight,
} from "lucide-vue-next";
import { getImageUrl } from "../../utils/imageUrl";
import { authService } from "../../services/authService";
import { rentaService, documentoService, pagoService, ticketService } from "../../services/dataService";
import { formatDate, getRentalStatusClass } from "../../utils/formatters";
import type { Renta, Documento, Usuario } from "../../models";

const route = useRoute();
const router = useRouter();
const activeTab = ref(route.query.tab?.toString() || "rentas");

const rentas = ref<Renta[]>([]);
const documentos = ref<Documento[]>([]);
const tickets = ref<any[]>([
  {
    id: "TK-882",
    titulo: "Duda sobre factura",
    estado: "abierto",
    creado_en: "2026-03-24",
  },
  {
    id: "TK-841",
    titulo: "Cambio de lugar de recogida",
    estado: "cerrado",
    creado_en: "2026-03-20",
  },
]);
const user = ref<Usuario | null>(null);
const loading = ref(true);

async function fetchProfileData() {
  const token = localStorage.getItem('rentacarros-token');
  if (!token) {
    router.push('/login');
    return;
  }

  loading.value = true;
  try {
    // We try to get everything in parallel but catch individually to not block the whole UI
    const [rentList, docList, meData] = await Promise.all([
      rentaService.listarCliente().catch(() => []), 
      documentoService.listarCliente().catch(() => []),
      authService.me().catch(err => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          router.push('/login');
        }
        return null;
      }),
    ]);

    rentas.value = rentList;
    documentos.value = docList;
    user.value = meData;
  } catch (e) {
    console.error("General error loading profile data", e);
  } finally {
    // Ensure we stop the spinner after a reasonable time or finishing
    loading.value = false;
  }
}

function logout() {
  authService.clearSession();
  router.push("/login");
}

const paymentModalData = ref<any>(null);
const notification = ref({ show: false, message: '', type: 'success' });

function showNotification(message: string, type: string = 'success') {
  notification.value = { show: true, message, type };
  setTimeout(() => {
    notification.value.show = false;
  }, 3000);
}

function pagarRenta(renta: any) {
  paymentModalData.value = renta;
}

function closePaymentModal() {
  paymentModalData.value = null;
}

async function confirmPayment() {
  if (!paymentModalData.value) return;
  const renta = paymentModalData.value;
  closePaymentModal();
  
  try {
    loading.value = true;
    await pagoService.pagar({
      renta: renta.id,
      monto: renta.costo_total,
      metodo_pago: "tarjeta_credito"
    });
    showNotification("¡Pago procesado con éxito! Tu reserva está confirmada.", "success");
    await fetchProfileData();
  } catch (error: any) {
    console.error("Error al pagar:", error);
    showNotification("Ocurrió un error al procesar tu tarjeta.", "error");
  } finally {
    loading.value = false;
  }
}

const uploadingDoc = ref(false);

async function handleFileUpload(event: any, tipo: string) {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('url_archivo', file);
  formData.append('tipo_documento', tipo);
  formData.append('nombre_documento', file.name);

  uploadingDoc.value = true;
  try {
    await documentoService.subirCliente(formData);
    showNotification(`Documento (${tipo}) subido con éxito. Un administrador lo verificará pronto.`, "success");
    await fetchProfileData();
  } catch (error: any) {
    console.error("Error uploading doc:", error);
    showNotification("Error al subir el documento.", "error");
  } finally {
    uploadingDoc.value = false;
  }
}

const savingProfile = ref(false);
async function updateIdentityInfo() {
  savingProfile.value = true;
  try {
    const payload: any = {
      numero_identidad: user.value?.numero_identidad,
      tipo_identidad: user.value?.tipo_identidad,
      numero_licencia_conducir: user.value?.numero_licencia_conducir,
      vencimiento_licencia: user.value?.vencimiento_licencia
    };
    await authService.updateMe(payload);
    showNotification("Información de identidad actualizada.", "success");
    await fetchProfileData();
  } catch (error) {
    console.error("Error updating identity:", error);
    showNotification("Error al actualizar la información.", "error");
  } finally {
    savingProfile.value = false;
  }
}

const showTicketModal = ref(false);
const newTicket = ref({
  titulo: '',
  descripcion: '',
  categoria: 'consulta',
  renta: ''
});
const sendingTicket = ref(false);

function openTicketModal() {
  newTicket.value = {
    titulo: '',
    descripcion: '',
    categoria: 'consulta',
    renta: ''
  };
  showTicketModal.value = true;
}

async function submitTicket() {
  if (!newTicket.value.titulo || !newTicket.value.descripcion) {
    showNotification("Por favor completa el título y la descripción.", "error");
    return;
  }

  sendingTicket.value = true;
  try {
    await ticketService.crearCliente(newTicket.value);
    showNotification("¡Ticket creado con éxito! Te contactaremos pronto.", "success");
    showTicketModal.value = false;
    await fetchProfileData();
  } catch (error) {
    console.error("Error creating ticket:", error);
    showNotification("Error al crear el ticket de soporte.", "error");
  } finally {
    sendingTicket.value = false;
  }
}

function triggerFileInput(tipo: string) {
  const el = document.getElementById(`file-input-${tipo}`);
  if (el) el.click();
}

const isDocVerified = (tipo: string) => {
  return documentos.value.some(d => d.tipo_documento === tipo && d.verificado);
};

onMounted(() => {
  fetchProfileData();
  // Safe timeout to stop loading if something hangs
  setTimeout(() => {
    if (loading.value) loading.value = false;
  }, 10000);
});
</script>

<template>
  <div class="client-layout">
    <ClientNavbar />

    <main class="profile-container-premium">
      <div v-if="loading" class="loading-state">
        <div class="spinner-premium"></div>
        <p>Sincronizando tu perfil...</p>
      </div>

      <div v-else-if="user" class="profile-layout-grid">
        <!-- Sidebar Navigation -->
        <aside class="sidebar-premium glass-panel">
          <div class="user-profile-header">
            <div class="avatar-glow">
              <div class="avatar-inner">
                <User :size="32" />
              </div>
            </div>
            <div class="user-details">
              <h3>{{ user?.nombre }} {{ user?.apellido }}</h3>
              <p>{{ user?.email }}</p>
              <div class="membership-badge">
                CLIENTE {{ user?.nivel_display || "GOLD" }}
              </div>
            </div>
          </div>

          <nav class="sidebar-menu">
            <button
              @click="activeTab = 'dashboard'"
              :class="{ active: activeTab === 'dashboard' }"
            >
              <Settings :size="18" /> Dashboard
            </button>
            <button
              @click="activeTab = 'rentas'"
              :class="{ active: activeTab === 'rentas' }"
            >
              <Briefcase :size="18" /> Mis Reservas
            </button>
            <button
              @click="activeTab = 'documentos'"
              :class="{ active: activeTab === 'documentos' }"
            >
              <FileText :size="18" /> Documentación
            </button>
            <button
              @click="activeTab = 'soporte'"
              :class="{ active: activeTab === 'soporte' }"
            >
              <LifeBuoy :size="18" /> Soporte
            </button>
            <div class="menu-divider"></div>
            <button @click="logout" class="btn-logout-premium">
              <LogOut :size="18" /> Cerrar Sesión
            </button>
          </nav>
        </aside>

        <!-- Main Content area -->
        <div class="content-premium">
          <!-- DASHBOARD OVERVIEW -->
          <div v-if="activeTab === 'dashboard'" class="tab-view">
            <header class="view-header">
              <h1>
                Hola, <span>{{ user?.nombre }}</span>
              </h1>
              <p>
                Bienvenido de nuevo. Aquí tienes un resumen de tu actividad.
              </p>
            </header>

            <div class="stats-grid">
              <div class="stat-card glass-panel">
                <div class="stat-icon blue"><Calendar :size="20" /></div>
                <div class="stat-info">
                  <span class="stat-label">Rentas Activas</span>
                  <span class="stat-value">{{
                    rentas.filter((r) => r.estado === "en_progreso").length
                  }}</span>
                </div>
              </div>
              <div class="stat-card glass-panel">
                <div class="stat-icon green"><CheckCircle2 :size="20" /></div>
                <div class="stat-info">
                  <span class="stat-label">Completadas</span>
                  <span class="stat-value">{{
                    rentas.filter((r) => r.estado === "completado").length
                  }}</span>
                </div>
              </div>
              <div class="stat-card glass-panel">
                <div class="stat-icon purple"><DollarSign :size="20" /></div>
                <div class="stat-info">
                  <span class="stat-label">Puntos Rewards</span>
                  <span class="stat-value">2,450</span>
                </div>
              </div>
            </div>

            <div class="dashboard-secondary-grid">
              <div class="recent-activity glass-panel">
                <h3>Actividad Reciente</h3>
                <div v-if="rentas.length === 0" class="empty-mini">
                  No hay actividad reciente.
                </div>
                <div v-else class="mini-list">
                  <div
                    v-for="r in rentas.slice(0, 3)"
                    :key="r.id"
                    class="mini-item"
                  >
                    <div class="item-car-icon"><CarFront :size="18" /></div>
                    <div class="item-details">
                      <strong
                        >{{ r.vehiculo_marca }} {{ r.vehiculo_modelo }}</strong
                      >
                      <span>{{ r.fecha_inicio }}</span>
                    </div>
                    <div
                      :class="['mini-status', getRentalStatusClass(r.estado)]"
                    ></div>
                  </div>
                </div>
              </div>

              <div class="profile-completion glass-panel">
                <h3>Tu Perfil</h3>
                <div class="completion-circle">
                  <div class="circle-content">
                    <span class="percent">85%</span>
                    <span class="label">Completo</span>
                  </div>
                </div>
                <p>
                  Completa la verificación de documentos para desbloquear
                  tarifas premium.
                </p>
                <button @click="activeTab = 'documentos'" class="btn-link">
                  Verificar ahora <ChevronRight :size="14" />
                </button>
              </div>
            </div>
          </div>

          <!-- RENTALS LIST -->
          <div v-else-if="activeTab === 'rentas'" class="tab-view">
            <header class="view-header">
              <h2>Mis Reservas</h2>
              <p>Historial y gestión de tus alquileres de vehículos.</p>
            </header>

            <div v-if="rentas.length === 0" class="empty-mega glass-panel">
              <div class="mega-icon"><Briefcase :size="64" /></div>
              <h3>¿Listo para tu próximo viaje?</h3>
              <p>
                Aún no tienes reservaciones. Explora nuestra flota premium
                ahora.
              </p>
              <router-link to="/" class="btn-primary-premium">
                <CarFront :size="20" />
                Explorar Vehículos
              </router-link>
            </div>

            <div v-else class="premium-rentals-grid">
              <div
                v-for="r in rentas"
                :key="r.id"
                class="rental-card-premium glass-panel-hover"
              >
                <div class="r-header">
                  <span class="r-id">RESERVA #{{ r.id }}</span>
                  <div :class="['r-status-badge', getRentalStatusClass(r.estado)]">
                    {{ r.estado_display || r.estado }}
                  </div>
                </div>

                <div class="r-main">
                  <div class="r-vehicle">
                    <div class="r-img-placeholder">
                      <img v-if="r.vehiculo_foto" :src="getImageUrl(r.vehiculo_foto)" class="r-img" alt="Car" />
                      <CarFront v-else :size="32" />
                    </div>
                    <div class="r-v-name">
                      <h4>{{ r.vehiculo_marca }} {{ r.vehiculo_modelo }}</h4>
                      <p><MapPin :size="14" /> {{ r.lugar_recogida }}</p>
                    </div>
                  </div>

                    <div class="r-v-dates">
                      <div class="date-item">
                        <span>INICIO: </span>
                        <strong>{{ formatDate(r.fecha_inicio) }}</strong>
                      </div>
                      <ArrowRight :size="16" class="date-sep" />
                      <div class="date-item">
                        <span>FIN: </span>
                        <strong>{{ formatDate(r.fecha_fin) }}</strong>
                      </div>
                    </div>
                </div>

                <div class="r-footer">
                  <div class="r-price">
                    Total: <span>${{ r.costo_total }}</span>
                  </div>
                  <div class="r-actions">
                    <button class="btn-secondary-sm">Detalles</button>
                    <button
                      v-if="r.estado === 'pendiente'"
                      class="btn-accent-sm"
                      @click="pagarRenta(r)"
                    >
                      Pagar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- DOCUMENTS -->
          <div v-else-if="activeTab === 'documentos'" class="tab-view">
            <header class="view-header">
              <h2>Verificación de Identidad</h2>
              <p>Sube las fotos de tu documentación para verificar tu cuenta.</p>
            </header>

            <div class="docs-bento">
              <!-- ID Card -->
              <div
                class="doc-card glass-panel"
                :class="{ verified: isDocVerified('identidad'), uploading: uploadingDoc }"
              >
                <div class="doc-header">
                  <div class="doc-type-icon"><User :size="24" /></div>
                  <div v-if="isDocVerified('identidad')" class="v-check">
                    <CheckCircle2 :size="16" />
                  </div>
                </div>
                <h4>Identidad Oficial (INE / Pasaporte)</h4>
                <p>Sube una foto legible de tu INE o Pasaporte Mexicano.</p>
                <div class="doc-footer">
                  <input 
                    type="file" 
                    id="file-input-identidad" 
                    hidden 
                    accept="image/*,.pdf"
                    @change="handleFileUpload($event, 'identidad')"
                  />
                  <button @click="triggerFileInput('identidad')" class="btn-upload-premium" :disabled="uploadingDoc">
                    <Upload :size="14" v-if="!uploadingDoc" />
                    <span v-else class="mini-spinner"></span>
                    {{ isDocVerified('identidad') ? 'Actualizar' : 'Subir Foto' }}
                  </button>
                </div>
              </div>

              <!-- License Card -->
              <div 
                class="doc-card glass-panel"
                :class="{ verified: isDocVerified('licencia'), uploading: uploadingDoc }"
              >
                <div class="doc-header">
                  <div class="doc-type-icon"><FileText :size="24" /></div>
                  <div v-if="isDocVerified('licencia')" class="v-check">
                    <CheckCircle2 :size="16" />
                  </div>
                </div>
                <h4>Licencia de Conducir</h4>
                <p>Sube tu licencia de conducir vigente (Frente).</p>
                <div class="doc-footer">
                  <input 
                    type="file" 
                    id="file-input-licencia" 
                    hidden 
                    accept="image/*,.pdf"
                    @change="handleFileUpload($event, 'licencia')"
                  />
                  <button @click="triggerFileInput('licencia')" class="btn-upload-premium" :disabled="uploadingDoc">
                    <Upload :size="14" v-if="!uploadingDoc" />
                    <span v-else class="mini-spinner"></span>
                    {{ isDocVerified('licencia') ? 'Actualizar' : 'Subir Foto' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- SOPORTE -->
          <div v-else-if="activeTab === 'soporte'" class="tab-view">
            <header class="view-header">
              <h2>Soporte Elite</h2>
              <p>Asistencia prioritaria para tus viajes.</p>
            </header>

            <div class="support-premium-layout">
              <div class="tickets-section">
                <div class="section-header-row">
                  <h3>Mis Consultas</h3>
                  <button @click="openTicketModal" class="btn-new-ticket">
                    <Plus :size="16" /> Nuevo Ticket
                  </button>
                </div>

                <div class="tickets-premium-list">
                  <div
                    v-for="t in tickets"
                    :key="t.id"
                    class="ticket-row-premium glass-panel-hover"
                  >
                    <div class="t-main-info">
                      <span class="t-code">{{ t.id }}</span>
                      <strong class="t-subject">{{ t.titulo }}</strong>
                      <span class="t-time"
                        ><Clock :size="12" /> {{ t.creado_en }}</span
                      >
                    </div>
                    <div
                      :class="[
                        't-status-pill',
                        t.estado === 'abierto' ? 'open' : 'closed',
                      ]"
                    >
                      {{ t.estado }}
                    </div>
                  </div>
                </div>
              </div>

              <aside class="support-contacts">
                <div class="contact-card glass-panel primary-accent">
                  <LifeBuoy :size="32" />
                  <h4>Concierge 24/7</h4>
                  <p>Resolución inmediata vía chat.</p>
                  <button class="btn-primary-premium">Hablar Ahora</button>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </main>

    <ClientFooter />

    <!-- Ticket Support Modal -->
    <Transition name="modal-bounce">
      <div v-if="showTicketModal" class="modal-overlay" @click.self="showTicketModal = false">
        <div class="modal-content glass-panel ticket-modal">
          <div class="modal-decoration">
            <div class="deco-circle"></div>
            <LifeBuoy :size="48" class="deco-icon" />
          </div>

          <div class="modal-header">
            <h3>Centro de Apoyo</h3>
            <p>Describe tu inconveniente y nuestro equipo elite te contactará.</p>
          </div>

          <div class="ticket-form-body">
            <!-- Asunto -->
            <div class="p-field">
              <label>¿Cuál es el motivo?</label>
              <div class="input-with-icon">
                <FileText :size="18" />
                <input 
                  v-model="newTicket.titulo" 
                  type="text" 
                  placeholder="Ej: Problemas con mi reserva actual" 
                />
              </div>
            </div>
            
            <div class="p-grid">
              <!-- Categoría -->
              <div class="p-field">
                <label>Categoría</label>
                <div class="input-with-icon">
                  <Tag :size="18" />
                  <select v-model="newTicket.categoria">
                    <option value="consulta">Consulta General</option>
                    <option value="pago">Pagos y Facturas</option>
                    <option value="vehiculo">Sobre el vehículo</option>
                    <option value="verificacion">Identidad</option>
                    <option value="otro">Otros</option>
                  </select>
                </div>
              </div>

              <!-- Renta -->
              <div class="p-field">
                <label>Reserva (Opcional)</label>
                <div class="input-with-icon">
                  <Briefcase :size="18" />
                  <select v-model="newTicket.renta">
                    <option value="">Ninguna</option>
                    <option v-for="r in rentas" :key="r.id" :value="r.id">
                      #{{ r.id }} - {{ r.vehiculo_marca }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Descripción -->
            <div class="p-field">
              <label>Detalles del caso</label>
              <textarea 
                v-model="newTicket.descripcion" 
                rows="4" 
                placeholder="Explica detalladamente qué sucedió..."
              ></textarea>
            </div>
          </div>
          
          <div class="modal-actions-premium">
            <button @click="showTicketModal = false" class="btn-cancel-premium">
              Cerrar
            </button>
            <button @click="submitTicket" class="btn-confirm-premium" :disabled="sendingTicket">
              <span v-if="!sendingTicket">Enviar Solicitud</span>
              <span v-else class="mini-spinner white"></span>
              <Send v-if="!sendingTicket" :size="18" />
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Toast Notification -->
    <div v-if="notification.show" :class="['toast-notification', notification.type]">
      <CheckCircle2 v-if="notification.type === 'success'" :size="20" />
      <AlertCircle v-else :size="20" />
      <span>{{ notification.message }}</span>
    </div>

  </div>
</template>

<style scoped>
.profile-container-premium {
  max-width: 1500px;
  margin: 0 auto;
  padding: 4rem 5% 6rem;
  min-height: 80vh;
}

.profile-layout-grid {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 4rem;
  align-items: start;
}

/* Sidebar Premium */
.sidebar-premium {
  padding: 2.5rem 1.5rem;
  border-radius: 32px;
  position: sticky;
  top: 110px;
}
.user-profile-header {
  text-align: center;
  margin-bottom: 3rem;
}
.avatar-glow {
  width: 90px;
  height: 90px;
  margin: 0 auto 1.5rem;
  padding: 3px;
  border-radius: 50%;
  background: linear-gradient(45deg, var(--accent-primary), transparent);
}
.avatar-inner {
  width: 100%;
  height: 100%;
  background: var(--bg-surface);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-primary);
  border: 2px solid var(--border-color);
}
.user-details h3 {
  font-size: 1.25rem;
  font-weight: 800;
  margin-bottom: 0.25rem;
}
.user-details p {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 1rem;
}
.membership-badge {
  display: inline-block;
  background: var(--accent-glow);
  color: var(--accent-primary);
  font-size: 0.65rem;
  font-weight: 800;
  padding: 0.35rem 1rem;
  border-radius: 30px;
  letter-spacing: 0.1em;
}

.sidebar-menu {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.sidebar-menu button {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.5rem;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-weight: 600;
  cursor: pointer;
  border-radius: 16px;
  transition: all 0.3s;
  text-align: left;
}
.sidebar-menu button:hover {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-primary);
}
.sidebar-menu button.active {
  background: var(--accent-primary);
  color: white;
  box-shadow: 0 10px 20px rgba(99, 102, 241, 0.2);
}
.menu-divider {
  height: 1px;
  background: var(--border-color);
  margin: 1rem 0;
}
.btn-logout-premium {
  color: #f87171 !important;
}
.btn-logout-premium:hover {
  background: rgba(239, 68, 68, 0.1) !important;
}

/* View Header */
.view-header {
  margin-bottom: 3.5rem;
  border-left: 5px solid var(--accent-primary);
  padding-left: 2rem;
  position: relative;
}
.view-header h1,
.view-header h2 {
  font-size: 2.75rem;
  font-weight: 950;
  margin-bottom: 0.75rem;
  letter-spacing: -0.04em;
  line-height: 1;
}
.view-header h1 span {
  color: var(--accent-primary);
  opacity: 0.9;
}
.view-header p {
  font-size: 1.15rem;
  color: var(--text-muted);
  font-weight: 500;
}

/* Stats Cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  margin-bottom: 3rem;
}
.stat-card {
  padding: 2.25rem;
  border-radius: 28px;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  border: 1px solid var(--border-color);
  background: linear-gradient(135deg, var(--bg-surface), rgba(255, 255, 255, 0.02));
}
.stat-card:hover {
  transform: translateY(-8px);
  border-color: var(--accent-primary);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
}
.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}
.stat-icon.blue {
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
  color: white;
}
.stat-icon.green {
  background: linear-gradient(135deg, #10b981, #34d399);
  color: white;
}
.stat-icon.purple {
  background: linear-gradient(135deg, #8b5cf6, #a78bfa);
  color: white;
}
.stat-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-bottom: 0.25rem;
}
.stat-value {
  font-size: 1.8rem;
  font-weight: 900;
}

/* Empty States Mega */
.empty-mega {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6rem 3rem;
  text-align: center;
  border-radius: 40px;
  background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.05), transparent);
  margin-top: 1rem;
}

.mega-icon {
  width: 140px;
  height: 140px;
  background: var(--accent-glow);
  color: var(--accent-primary);
  border-radius: 35% 65% 70% 30% / 30% 40% 60% 70%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2.5rem;
  animation: blobFloat 8s ease-in-out infinite;
  box-shadow: 0 20px 40px rgba(99, 102, 241, 0.15);
}

@keyframes blobFloat {
  0%, 100% { 
    transform: translateY(0) rotate(0deg); 
    border-radius: 35% 65% 70% 30% / 30% 40% 60% 70%; 
  }
  33% {
    border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
  }
  66% {
    transform: translateY(-20px) rotate(5deg);
    border-radius: 40% 60% 70% 30% / 40% 70% 30% 60%;
  }
}

.empty-mega h3 {
  font-size: 2.25rem;
  font-weight: 900;
  margin-bottom: 1.25rem;
  letter-spacing: -0.03em;
  color: var(--text-primary);
}

.empty-mega p {
  font-size: 1.15rem;
  color: var(--text-secondary);
  max-width: 460px;
  margin-bottom: 3rem;
  line-height: 1.7;
}

/* Dashboard Secondary Grid */
.dashboard-secondary-grid {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 2rem;
}
.recent-activity,
.profile-completion {
  padding: 2.5rem;
  border-radius: 32px;
}
.recent-activity h3,
.profile-completion h3 {
  font-size: 1.2rem;
  font-weight: 800;
  margin-bottom: 2rem;
}

.mini-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.mini-item {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.25rem;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 20px;
  position: relative;
  border: 1px solid transparent;
  transition: all 0.3s;
}
.mini-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: var(--border-color);
  transform: scale(1.01);
}
.item-car-icon {
  width: 40px;
  height: 40px;
  background: var(--bg-secondary);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-primary);
}
.item-details strong {
  display: block;
  font-size: 0.95rem;
}
.item-details span {
  font-size: 0.8rem;
  color: var(--text-muted);
}
.mini-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  right: 1.5rem;
  position: absolute;
}

.profile-completion {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.completion-circle {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  border: 8px solid var(--border-color);
  border-top-color: var(--accent-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;
}
.circle-content {
  display: flex;
  flex-direction: column;
}
.circle-content .percent {
  font-size: 1.8rem;
  font-weight: 900;
}
.circle-content .label {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
}
.btn-link {
  background: none;
  border: none;
  color: var(--accent-primary);
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  margin-top: 1rem;
}

/* Rentals Grid */
.premium-rentals-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}
.rental-card-premium {
  padding: 2.5rem;
  border-radius: 32px;
  border: 1px solid var(--border-color);
}
.r-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
}
.r-id {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}
.r-status-badge {
  padding: 0.45rem 1.25rem;
  border-radius: 30px;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
}

.r-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2.5rem;
}
.r-vehicle {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}
.r-img-placeholder {
  width: 70px;
  height: 70px;
  background: var(--bg-secondary);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-primary);
  overflow: hidden;
}
.r-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.r-v-name h4 {
  font-size: 1.25rem;
  font-weight: 800;
  margin-bottom: 0.25rem;
}
.r-v-name p {
  font-size: 0.85rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.r-dates {
  display: flex;
  align-items: center;
  gap: 2.5rem;
}
.date-box span {
  display: block;
  font-size: 0.65rem;
  font-weight: 800;
  color: var(--accent-primary);
  margin-bottom: 0.4rem;
}
.date-box strong {
  font-size: 1.1rem;
  font-weight: 700;
}
.date-sep {
  color: var(--border-color);
}

.r-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--border-color);
  padding-top: 2rem;
}
.r-price {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-secondary);
}
.r-price span {
  font-size: 1.4rem;
  font-weight: 900;
  color: var(--text-primary);
  margin-left: 0.5rem;
}
.r-actions {
  display: flex;
  gap: 1rem;
}

/* Buttons Premium */
.btn-primary-premium {
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: white;
  border: none;
  padding: 1.25rem 3rem;
  border-radius: 18px;
  font-weight: 800;
  font-size: 1.05rem;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  box-shadow: 0 10px 25px rgba(99, 102, 241, 0.25);
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  font-family: inherit;
}
.btn-primary-premium:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 15px 35px rgba(99, 102, 241, 0.35);
}
.btn-secondary-sm:hover,
.btn-accent-sm:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

/* Modal Overlay */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

/* Premium Ticket Modal */
.ticket-modal {
  max-width: 600px;
  position: relative;
  overflow: visible;
  padding: 3.5rem 2.5rem 2.5rem;
}

.modal-decoration {
  position: absolute;
  top: -40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
}

.deco-circle {
  width: 80px;
  height: 80px;
  background: var(--accent-primary);
  border-radius: 50%;
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
  position: absolute;
  z-index: -1;
}

.deco-icon {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  padding: 1.25rem;
}

.ticket-form-body {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.p-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  text-align: left;
}

.p-field label {
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  color: var(--accent-primary);
  letter-spacing: 0.05em;
  padding-left: 0.5rem;
}

.input-with-icon {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 0 1.25rem;
  transition: all 0.3s;
}

.input-with-icon:focus-within {
  border-color: var(--accent-primary);
  background: rgba(255, 255, 255, 0.05);
  box-shadow: 0 0 0 4px var(--accent-glow);
}

.input-with-icon svg {
  color: var(--text-muted);
}

.input-with-icon input,
.input-with-icon select {
  flex: 1;
  background: transparent;
  border: none;
  padding: 1rem 0;
  color: var(--text-primary);
  font-weight: 600;
  outline: none;
}

.p-field textarea {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 1.25rem;
  color: var(--text-primary);
  font-weight: 500;
  outline: none;
  transition: all 0.3s;
  resize: none;
}

.p-field textarea:focus {
  border-color: var(--accent-primary);
  background: rgba(255, 255, 255, 0.05);
}

.p-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.modal-actions-premium {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 1rem;
  margin-top: 2.5rem;
}

.btn-cancel-premium {
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 1rem;
  color: var(--text-secondary);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-confirm-premium {
  background: var(--accent-primary);
  border: none;
  border-radius: 14px;
  padding: 1rem;
  color: white;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  cursor: pointer;
  transition: all 0.4s;
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.3);
}

.btn-confirm-premium:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
}

.btn-confirm-premium:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.mini-spinner.white {
  border-top-color: white;
}

/* Modal Animation */
.modal-bounce-enter-active {
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.modal-bounce-leave-active {
  transition: all 0.3s cubic-bezier(0.6, -0.28, 0.735, 0.045);
}
.modal-bounce-enter-from,
.modal-bounce-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(20px);
}

/* Toasts */
.toast-notification {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-weight: 700;
  font-size: 0.95rem;
  z-index: 2000;
  animation: slideInRight 0.3s ease;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.toast-notification.success {
  background: #10b981;
  color: white;
}

.toast-notification.error {
  background: #ef4444;
  color: white;
}

@keyframes slideInRight {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.btn-secondary-sm {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
}
.btn-accent-sm {
  background: var(--accent-glow);
  color: var(--accent-primary);
  border: 1px solid var(--accent-primary);
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
}

/* Docs Bento */
.docs-bento {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
}
.doc-card {
  padding: 3rem 2rem;
  border-radius: 32px;
  text-align: center;
  transition: all 0.3s;
}
.doc-card.verified {
  border-color: var(--success);
}
.doc-header {
  position: relative;
  width: 60px;
  height: 60px;
  margin: 0 auto 1.5rem;
}
.doc-type-icon {
  width: 100%;
  height: 100%;
  background: var(--bg-secondary);
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-primary);
}
.v-check {
  position: absolute;
  bottom: -5px;
  right: -5px;
  background: var(--success);
  color: white;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid var(--bg-surface);
}
.btn-upload-premium {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  padding: 0.8rem 1.5rem;
  border-radius: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  margin: 1.5rem auto 0;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 160px;
}
.btn-upload-premium:not(:disabled):hover {
  background: var(--accent-glow);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}
.mini-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-top-color: var(--accent-primary);
  border-radius: 50%;
  animation: mini-spin 0.6s linear infinite;
}
@keyframes mini-spin {
  to { transform: rotate(360deg); }
}
.doc-card.uploading {
  opacity: 0.7;
  pointer-events: none;
}

/* Support layout */
.support-premium-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 3rem;
}
.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}
.btn-new-ticket {
  background: var(--accent-glow);
  color: var(--accent-primary);
  border: 1px solid var(--accent-primary);
  padding: 0.6rem 1.2rem;
  border-radius: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.tickets-premium-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.ticket-row-premium {
  padding: 1.5rem 2rem;
  border-radius: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.t-main-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.t-code {
  font-size: 0.7rem;
  font-family: monospace;
  color: var(--accent-primary);
  font-weight: 800;
}
.t-subject {
  font-size: 1.05rem;
  font-weight: 700;
}
.t-time {
  font-size: 0.75rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.t-status-pill {
  padding: 0.35rem 0.85rem;
  border-radius: 30px;
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
}
.t-status-pill.open {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}
.t-status-pill.closed {
  background: var(--bg-secondary);
  color: var(--text-muted);
}

.contact-card.primary-accent {
  background: var(--accent-primary);
  color: white;
  text-align: center;
  padding: 3rem 2rem;
  border: none;
}
.contact-card.primary-accent p {
  color: rgba(255, 255, 255, 0.8);
  margin: 0.5rem 0 2rem;
}
.contact-card.primary-accent .btn-primary-premium {
  background: white;
  color: var(--accent-primary);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

/* Animation etc */
.tab-view {
  animation: slideUp 0.5s ease-out;
}
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1100px) {
  .profile-layout-grid {
    grid-template-columns: 1fr;
  }
  .sidebar-premium {
    position: static;
  }
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
  .dashboard-secondary-grid {
    grid-template-columns: 1fr;
  }
}
</style>
