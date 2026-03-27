<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ClientNavbar from "../../components/ClientNavbar.vue";
import ClientFooter from "../../components/ClientFooter.vue";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  UserCheck,
  CreditCard,
  Info,
  Plus,
  ChevronRight,
  CheckCircle,
} from "lucide-vue-next";
import api from "../../api/axios";
import { getImageUrl } from "../../utils/imageUrl";

const route = useRoute();
const router = useRouter();
const vehicle = ref<any>(null);
const loading = ref(true);
const submitting = ref(false);
const error = ref("");
const success = ref(false);

const form = ref({
  vehiculo: route.params.id,
  fecha_inicio: "",
  fecha_fin: "",
  lugar_recogida: "Sucursal Central",
  lugar_entrega: "Sucursal Central",
  chofer: null,
  solicitudes_especiales: "",
  codigo_promocion: "",
});

async function fetchVehicle() {
  try {
    const res = await api.get(`cliente/vehiculos/${route.params.id}/`);
    vehicle.value = res.data;
  } catch (e: any) {
    error.value = "No se pudo cargar la información del vehículo.";
  } finally {
    loading.value = false;
  }
}

const totalDays = computed(() => {
  if (!form.value.fecha_inicio || !form.value.fecha_fin) return 0;
  const start = new Date(form.value.fecha_inicio);
  const end = new Date(form.value.fecha_fin);
  const diff = end.getTime() - start.getTime();
  const days = Math.ceil(diff / (1000 * 3600 * 24));
  return days > 0 ? days : 1;
});

const estimatedTotal = computed(() => {
  if (!vehicle.value) return 0;
  return vehicle.value.tarifa_diaria * totalDays.value;
});

async function submitBooking() {
  if (!form.value.fecha_inicio || !form.value.fecha_fin) {
    error.value = "Por favor selecciona las fechas de inicio y fin.";
    return;
  }

  submitting.value = true;
  error.value = "";
  try {
    await api.post("cliente/rentales/crear/", form.value);
    success.value = true;
    setTimeout(() => {
      router.push("/perfil?tab=rentas");
    }, 3000);
  } catch (e: any) {
    error.value =
      e.response?.data?.error ||
      "Error al procesar la reserva. Verifica las fechas.";
  } finally {
    submitting.value = false;
  }
}



onMounted(fetchVehicle);
</script>

<template>
  <div class="client-layout">
    <ClientNavbar />

    <main class="booking-container">
      <div v-if="success" class="success-overlay">
        <div class="success-card glass-panel">
          <div class="success-icon"><CheckCircle :size="64" /></div>
          <h2>¡Reserva Solicitada!</h2>
          <p>
            Tu solicitud ha sido enviada con éxito. Un agente la revisará en
            breve.
          </p>
          <div class="count-down">
            Redirigiendo a tu perfil en 3 segundos...
          </div>
        </div>
      </div>

      <header class="booking-header">
        <button @click="router.back()" class="back-link">
          <ArrowLeft :size="20" /> Cancelar
        </button>
        <h1>Confirmar tu Reserva</h1>
      </header>

      <div class="booking-grid">
        <!-- Left: Form -->
        <div class="booking-left">
          <section class="booking-section glass-panel">
            <div class="section-title">
              <Calendar :size="20" />
              <h3>¿Cuándo necesitas el auto?</h3>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Fecha de Recogida</label>
                <input
                  v-model="form.fecha_inicio"
                  type="date"
                  :min="new Date().toISOString().split('T')[0]"
                  required
                />
              </div>
              <div class="form-group">
                <label>Fecha de Entrega</label>
                <input
                  v-model="form.fecha_fin"
                  type="date"
                  :min="form.fecha_inicio"
                  required
                />
              </div>
            </div>
          </section>

          <section class="booking-section glass-panel">
            <div class="section-title">
              <MapPin :size="20" />
              <h3>Ubicación</h3>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Punto de Recogida</label>
                <select v-model="form.lugar_recogida">
                  <option>Sucursal Central</option>
                  <option>Aeropuerto Internacional</option>
                  <option>Terminal de Buses</option>
                </select>
              </div>
              <div class="form-group">
                <label>Punto de Entrega</label>
                <select v-model="form.lugar_entrega">
                  <option>Sucursal Central</option>
                  <option>Aeropuerto Internacional</option>
                  <option>Misma que la recogida</option>
                </select>
              </div>
            </div>
          </section>

          <section class="booking-section glass-panel">
            <div class="section-title">
              <UserCheck :size="20" />
              <h3>Opciones Adicionales</h3>
            </div>
            <div class="options-grid">
              <label class="option-card" :class="{ active: form.chofer }">
                <input type="checkbox" v-model="form.chofer" hidden />
                <div class="check-circle"></div>
                <div class="opt-info">
                  <span class="opt-label">Solicitar Chofer</span>
                  <p class="opt-desc">
                    Un conductor certificado para tu viaje (+ $20/día)
                  </p>
                </div>
              </label>
            </div>
            <div class="form-group mt-4">
              <label>Notas o Solicitudes Especiales</label>
              <textarea
                v-model="form.solicitudes_especiales"
                rows="2"
                placeholder="Ej: Silla para bebé, portaequipajes..."
              ></textarea>
            </div>
          </section>

          <section class="booking-section glass-panel">
            <div class="section-title">
              <CreditCard :size="20" />
              <h3>Código Promocional</h3>
            </div>
            <div class="promo-input">
              <input
                v-model="form.codigo_promocion"
                type="text"
                placeholder="Ingresa tu cupón"
              />
              <button class="btn-outline">Aplicar</button>
            </div>
          </section>
        </div>

        <!-- Right: Summary -->
        <div class="booking-right">
          <div v-if="vehicle" class="summary-card glass-panel">
            <h3>Resumen de la Reserva</h3>

            <div class="summary-car">
              <img :src="getImageUrl(vehicle.foto_principal)" :alt="vehicle.marca" />
              <div>
                <strong>{{ vehicle.marca }} {{ vehicle.modelo }}</strong>
                <span>{{ vehicle.categoria || "Sedán" }}</span>
              </div>
            </div>

            <div class="summary-details">
              <div class="row">
                <span>Tarifa por día</span>
                <span>${{ Math.round(vehicle.tarifa_diaria) }}</span>
              </div>
              <div class="row">
                <span>Días totales</span>
                <span>{{ totalDays }}</span>
              </div>
              <div v-if="form.chofer" class="row extra">
                <span>Servicio de Chofer</span>
                <span>+$20/día</span>
              </div>
              <div class="row total">
                <span>Pago Estimado Total</span>
                <span
                  >${{
                    estimatedTotal + (form.chofer ? 20 * totalDays : 0)
                  }}</span
                >
              </div>
            </div>

            <div v-if="error" class="error-msg">{{ error }}</div>

            <button
              @click="submitBooking"
              :disabled="submitting"
              class="btn-primary-lg"
            >
              {{ submitting ? "Procesando..." : "Confirmar Reserva" }}
            </button>

            <div class="safety-info">
              <Info :size="16" />
              <p>
                Tu pago será procesado manualmente por seguridad después de
                confirmar la disponibilidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <ClientFooter />
  </div>
</template>

<style scoped>
.client-layout {
  min-height: 100vh;
  background: var(--bg-primary);
  padding-top: 100px;
  color: var(--text-primary);
}
.booking-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem 5rem;
}

.booking-header {
  margin-bottom: 2.5rem;
}
.back-link {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 1rem;
}
.booking-header h1 {
  font-size: 2rem;
  font-weight: 800;
}

.booking-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 2.5rem;
}

.booking-section {
  padding: 2rem;
  border-radius: 24px;
  margin-bottom: 2rem;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
}
.section-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  color: var(--accent-primary);
}
.section-title h3 {
  margin: 0;
  color: var(--text-primary);
  font-size: 1.15rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
}

input,
select,
textarea {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.85rem 1rem;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
}
input:focus,
select:focus,
textarea:focus {
  border-color: var(--accent-primary);
}

/* Option Cards */
.options-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}
.option-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 15px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: all 0.2s;
}
.option-card:hover {
  border-color: var(--text-muted);
}
.option-card.active {
  border-color: var(--accent-primary);
  background: rgba(99, 102, 241, 0.05);
}

.check-circle {
  width: 22px;
  height: 22px;
  border: 2px solid var(--border-color);
  border-radius: 50%;
  position: relative;
}
.option-card.active .check-circle {
  border-color: var(--accent-primary);
  background: var(--accent-primary);
}
.option-card.active .check-circle::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 7px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.opt-label {
  font-weight: 700;
  font-size: 1rem;
  color: var(--text-primary);
}
.opt-desc {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.promo-input {
  display: flex;
  gap: 1rem;
}
.promo-input input {
  flex: 1;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Summary */
.summary-card {
  padding: 2rem;
  border-radius: 30px;
  border: 1px solid var(--border-color);
  position: sticky;
  top: 120px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-lg);
}
.summary-car {
  display: flex;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 1.5rem;
}
.summary-car img {
  width: 100px;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}
.summary-car div {
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.summary-car strong {
  font-size: 1.1rem;
  color: var(--text-primary);
}
.summary-car span {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.summary-details {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-bottom: 2rem;
}
.row {
  display: flex;
  justify-content: space-between;
  font-size: 0.95rem;
  color: var(--text-secondary);
}
.row.extra {
  color: var(--accent-primary);
  font-weight: 600;
}
.row.total {
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
  color: var(--text-primary);
  font-weight: 800;
  font-size: 1.25rem;
}

.btn-primary-lg {
  width: 100%;
  padding: 1.25rem;
  border-radius: 15px;
  font-weight: 800;
}
.error-msg {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  padding: 0.75rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  font-size: 0.85rem;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.safety-info {
  margin-top: 1.5rem;
  display: flex;
  gap: 0.75rem;
  color: var(--text-muted);
  font-size: 0.75rem;
}

/* Success Overlay */
.success-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.success-card {
  text-align: center;
  padding: 4rem;
  border-radius: 40px;
  max-width: 500px;
  border: 1px solid var(--accent-primary);
  background: white;
}
.success-icon {
  color: var(--success);
  margin-bottom: 2rem;
}
.success-card h2 {
  font-size: 2.25rem;
  font-weight: 800;
  margin-bottom: 1rem;
  color: var(--text-primary);
}
.success-card p {
  font-size: 1.1rem;
  color: var(--text-secondary);
  margin-bottom: 2rem;
}
.count-down {
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.9rem;
}

@media (max-width: 900px) {
  .booking-grid {
    grid-template-columns: 1fr;
  }
  .booking-right {
    order: -1;
  }
  .summary-card {
    position: static;
  }
}
</style>
