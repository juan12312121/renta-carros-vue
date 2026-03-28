<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import {
  ArrowLeft, ArrowRight, Calendar, ShieldCheck, Fuel,
  Settings2, Users, MapPin, Star, CheckCircle2, Zap,
  Gauge, CarFront, Info,
  ChevronLeft, ChevronRight, LocateFixed
} from 'lucide-vue-next'
import api from '../../api/axios'
import { getImageUrl } from '../../utils/imageUrl'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const route = useRoute()
const router = useRouter()

/* ─── Vehicle Data ─── */
const vehicle = ref<any>(null)
const relatedVehicles = ref<any[]>([])
const loading = ref(true)
const error = ref('')

/* ─── Gallery ─── */
const activeImageIndex = ref(0)
const galleryImages = computed(() => {
  if (!vehicle.value) return []
  // Use main image + generate gallery from same image (backend gives one for now)
  const main = vehicle.value.foto_principal
  return main ? [main] : []
})

function nextImage() {
  if (galleryImages.value.length <= 1) return
  activeImageIndex.value = (activeImageIndex.value + 1) % galleryImages.value.length
}
function prevImage() {
  if (galleryImages.value.length <= 1) return
  activeImageIndex.value = (activeImageIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length
}

/* ─── Booking Form ─── */
const bookingForm = ref({
  vehiculo: route.params.id,
  fecha_inicio: '',
  fecha_fin: '',
  lugar_recogida: 'Sucursal Central',
  lugar_entrega: 'Sucursal Central',
  coords_recogida: null as [number, number] | null,
  coords_entrega: null as [number, number] | null,
  chofer: null as boolean | null,
  solicitudes_especiales: '',
  codigo_promocion: ''
})
const submitting = ref(false)
const bookingError = ref('')
const bookingSuccess = ref(false)

const totalDays = computed(() => {
  if (!bookingForm.value.fecha_inicio || !bookingForm.value.fecha_fin) return 0
  const start = new Date(bookingForm.value.fecha_inicio)
  const end = new Date(bookingForm.value.fecha_fin)
  const diff = end.getTime() - start.getTime()
  const days = Math.ceil(diff / (1000 * 3600 * 24))
  return days > 0 ? days : 0
})

const estimatedTotal = computed(() => {
  if (!vehicle.value || !totalDays.value) return 0
  const base = vehicle.value.tarifa_diaria * totalDays.value
  const chofer = bookingForm.value.chofer ? 20 * totalDays.value : 0
  return base + chofer
})

const todayStr = new Date().toISOString().split('T')[0]

/* ─── Section Animations ─── */

let observer: IntersectionObserver | null = null

onMounted(() => {
  fetchVehicle()
  initMap()
  // Intersection observer for fade-in animations
  observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        (e.target as HTMLElement).classList.add('visible')
      }
    })
  }, { threshold: 0.1 })
})

onUnmounted(() => {
  observer?.disconnect()
})

function registerSection(el: any) {
  if (el && observer) {
    observer.observe(el)
  }
}

/* ─── Fetch Data ─── */
async function fetchVehicle() {
  loading.value = true
  try {
    const [res, relatedRes] = await Promise.all([
      api.get(`cliente/vehiculos/${route.params.id}/`),
      api.get('cliente/vehiculos/')
    ])
    vehicle.value = res.data
    relatedVehicles.value = (relatedRes.data.vehiculos || relatedRes.data)
      .filter((v: any) => v.id !== Number(route.params.id))
      .slice(0, 6)
  } catch (e: any) {
    error.value = 'No se pudo cargar la información del vehículo.'
  } finally {
    loading.value = false
  }
}

/* ─── Submit Booking ─── */
async function submitBooking() {
  if (!bookingForm.value.fecha_inicio || !bookingForm.value.fecha_fin) {
    bookingError.value = 'Selecciona las fechas de recogida y entrega.'
    return
  }
  if (totalDays.value <= 0) {
    bookingError.value = 'La fecha de entrega debe ser posterior a la de recogida.'
    return
  }

  submitting.value = true
  bookingError.value = ''
  try {
    const payload: any = { ...bookingForm.value }
    if (payload.chofer) {
      payload.solicitudes_especiales = `[REQUIERE CHOFER] ` + (payload.solicitudes_especiales || '')
    }
    delete payload.chofer // Eliminar el booleano para no romper la llave foranea en el Serializer

    console.log('[BOOKING REQUEST] Payload enviado:', payload)
    const resp = await api.post('cliente/rentales/crear/', payload)
    console.log('[BOOKING SUCCESS] Respuesta del servidor:', resp.data)
    bookingSuccess.value = true
    setTimeout(() => {
      router.push('/perfil?tab=rentas')
    }, 3000)
  } catch (err: any) {
    console.error('[BOOKING ERROR] Falló al solicitar la reserva:', err)
    if (err.response) {
      console.error('[BOOKING ERROR DETAILS] Response Status:', err.response.status)
      console.error('[BOOKING ERROR DETAILS] Response Data:', err.response.data)
      bookingError.value = typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data)
    } else {
      bookingError.value = 'Revisa la consola del navegador. Ocurrió un error inesperado.'
    }
  } finally {
    submitting.value = false
  }
}

/* ─── Image Helpers (Global utility used in template) ─── */

/* ─── Related vehicle scroll ─── */
const relatedScrollEl = ref<HTMLElement | null>(null)
function scrollRelated(dir: number) {
  relatedScrollEl.value?.scrollBy({ left: dir * 340, behavior: 'smooth' })
}

/* ─── Map Logic ─── */
const mapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null
let markerStart: L.Marker | null = null
let markerEnd: L.Marker | null = null

const activeLocationType = ref<'recogida' | 'entrega'>('recogida')

function initMap() {
  console.log('[MAPA] Intentando iniciar...');
  if (!mapContainer.value) {
    console.error('[MAPA] Contenedor del mapa no encontrado en el DOM.');
    return
  }

  // Dar tiempo al navegador para que el contenedor tenga tamaño (Critico en Glassmorphism)
  setTimeout(() => {
    if (!mapContainer.value) return
    if (mapInstance) {
       console.log('[MAPA] Ya existe una instancia, saltando reinicio.');
       return
    }

    const w = mapContainer.value.offsetWidth;
    const h = mapContainer.value.offsetHeight;
    console.log(`[MAPA] Contenedor detectado. Dimensiones: ${w}x${h}`);

    // Coordenadas Ciudad de México por defecto
    const center: [number, number] = [19.4326, -99.1332]
    
    try {
      // Inicializar mapa
      console.log('[MAPA] Creando instancia de Leaflet...');
      mapInstance = L.map(mapContainer.value, {
        scrollWheelZoom: false,
        zoomControl: true
      }).setView(center, 13)

      // Proveedor estándar OSM (muy estable)
      console.log('[MAPA] Cargando TileLayer (OpenStreetMap)...');
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance)

      // Forzar recalculo de dimensiones
      mapInstance.invalidateSize()
      
      // Arreglo Nuclear: seguramos que el mapa se estira cada pocos ms al inicio
      let attempts = 0
      const checkSize = setInterval(() => {
        attempts++
        console.log(`[MAPA] Forzando re-layout (Intento ${attempts})...`);
        mapInstance?.invalidateSize()
        if (attempts > 5) clearInterval(checkSize)
      }, 500)

      // Fix de Iconos usando URLs absolutas para evitar fallos en Vercel
      const DefaultIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
      })
      L.Marker.prototype.options.icon = DefaultIcon

      mapInstance.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng
        setPlace(lat, lng, activeLocationType.value)
      })
      
      console.log('[MAPA] Inicialización completada con éxito.');
    } catch (err) {
      console.error('[MAPA] Error al inicializar:', err);
    }
  }, 500)
}

async function setPlace(lat: number, lng: number, type: 'recogida' | 'entrega') {
  if (!mapInstance) return
  
  const iconHtml = type === 'recogida' 
    ? '<div class="map-marker start"><div class="marker-dot"></div></div>'
    : '<div class="map-marker end"><div class="marker-dot"></div></div>'

  const customIcon = L.divIcon({
    html: iconHtml,
    className: 'custom-div-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  })

  if (type === 'recogida') {
    if (markerStart) markerStart.remove()
    markerStart = L.marker([lat, lng], { icon: customIcon }).addTo(mapInstance)
    bookingForm.value.coords_recogida = [lat, lng]
    if (!markerEnd) mapInstance.panTo([lat, lng])
  } else {
    if (markerEnd) markerEnd.remove()
    markerEnd = L.marker([lat, lng], { icon: customIcon }).addTo(mapInstance)
    bookingForm.value.coords_entrega = [lat, lng]
    if (!markerStart) mapInstance.panTo([lat, lng])
  }

  // Reverse Geocoding via Nominatim
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
      headers: {
        'User-Agent': 'rentacarros_frontend_vue'
      }
    })
    const data = await res.json()
    if (data && data.display_name) {
      if (type === 'recogida') bookingForm.value.lugar_recogida = data.display_name
      else bookingForm.value.lugar_entrega = data.display_name
    }
  } catch (err) {
    console.error('Error in reverse geocoding:', err)
    const addr = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    if (type === 'recogida') bookingForm.value.lugar_recogida = addr
    else bookingForm.value.lugar_entrega = addr
  }
}

async function useCurrentLocation() {
  if (!navigator.geolocation) return
  
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords
    if (mapInstance) {
      mapInstance.setView([latitude, longitude], 15)
      setPlace(latitude, longitude, activeLocationType.value)
    }
  }, (err) => {
    console.error('Geolocation error:', err)
  })
}

</script>

<template>
  <div class="client-layout">
    <ClientNavbar />

    <!-- ═══ SUCCESS OVERLAY ═══ -->
    <Transition name="overlay">
      <div v-if="bookingSuccess" class="success-overlay">
        <div class="success-card">
          <div class="success-icon-wrap">
            <CheckCircle2 :size="64" />
          </div>
          <h2>¡Reserva Solicitada!</h2>
          <p>Tu solicitud ha sido enviada con éxito. Un agente la revisará en breve.</p>
          <div class="countdown-text">Redirigiendo a tu perfil en 3 segundos...</div>
        </div>
      </div>
    </Transition>

    <!-- ═══ LOADING STATE ═══ -->
    <main v-if="loading" class="loading-state">
      <div class="loading-grid">
        <div class="skeleton hero-skel"></div>
        <div class="skeleton-row">
          <div class="skeleton skel-sm"></div>
          <div class="skeleton skel-sm"></div>
          <div class="skeleton skel-sm"></div>
          <div class="skeleton skel-sm"></div>
        </div>
      </div>
    </main>

    <!-- ═══ ERROR STATE ═══ -->
    <main v-else-if="error && !vehicle" class="error-state">
      <div class="error-card glass-panel">
        <h3>Oops!</h3>
        <p>{{ error }}</p>
        <router-link to="/" class="btn-primary">Volver al catálogo</router-link>
      </div>
    </main>

    <!-- ═══ MAIN CONTENT ═══ -->
    <div v-else-if="vehicle" class="vd-page">

      <!-- ─── HERO SECTION ─── -->
      <section class="vd-hero">
        <div class="vd-hero-inner">
          <!-- Image Side -->
          <div class="vd-hero-image">
            <div class="vd-gallery-wrap">
              <img
                :src="getImageUrl(galleryImages[activeImageIndex])"
                :alt="vehicle.marca + ' ' + vehicle.modelo"
                class="vd-main-img"
              />
              <div class="vd-img-overlay-top">
                <button @click="router.back()" class="vd-back-btn">
                  <ArrowLeft :size="18" />
                </button>
              </div>
              <!-- Gallery Nav (if multiple images) -->
              <div v-if="galleryImages.length > 1" class="vd-gallery-nav">
                <button @click="prevImage" class="vd-nav-btn"><ChevronLeft :size="20" /></button>
                <span class="vd-img-counter">{{ activeImageIndex + 1 }} / {{ galleryImages.length }}</span>
                <button @click="nextImage" class="vd-nav-btn"><ChevronRight :size="20" /></button>
              </div>
            </div>
          </div>

          <!-- Info Side -->
          <div class="vd-hero-info">
            <span class="vd-category">{{ vehicle.categoria || 'Luxury Sedan' }}</span>
            <h1 class="vd-title">{{ vehicle.marca }} {{ vehicle.modelo }}</h1>
            <p class="vd-year">{{ vehicle.ano || '2024' }}</p>

            <div class="vd-rating-row">
              <div class="vd-rating-pill">
                <Star :size="14" fill="currentColor" />
                <span>4.9</span>
              </div>
              <span class="vd-reviews-count">124 reseñas</span>
            </div>

            <div class="vd-price-hero">
              <span class="vd-currency">$</span>
              <span class="vd-amount">{{ Math.round(vehicle.tarifa_diaria) }}</span>
              <span class="vd-period">/día</span>
            </div>

            <div class="vd-hero-badges">
              <div class="vd-badge"><ShieldCheck :size="14" /> Seguro incluido</div>
              <div class="vd-badge"><Zap :size="14" /> Entrega express</div>
              <div class="vd-badge"><CheckCircle2 :size="14" /> Verificado</div>
            </div>

            <!-- Mobile CTA (visible on mobile only) -->
            <a href="#booking-section" class="vd-mobile-cta">
              <Zap :size="18" fill="currentColor" />
              Reservar Ahora
            </a>
          </div>
        </div>
      </section>

      <!-- ─── BENTO SPECS ─── -->
      <section class="vd-bento" :ref="registerSection">
        <div class="vd-bento-grid">
          <div class="vd-bento-card">
            <Users :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">CAPACIDAD</span>
              <p class="vd-bento-value">{{ vehicle.numero_asientos }} Asientos</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <Settings2 :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">TRANSMISIÓN</span>
              <p class="vd-bento-value" style="text-transform: capitalize;">{{ vehicle.transmision }}</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <Fuel :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">COMBUSTIBLE</span>
              <p class="vd-bento-value" style="text-transform: capitalize;">{{ vehicle.tipo_combustible }}</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <CarFront :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">AÑO</span>
              <p class="vd-bento-value">{{ vehicle.ano }}</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <Info :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">COLOR</span>
              <p class="vd-bento-value" style="text-transform: capitalize;">{{ vehicle.color || 'No especificado' }}</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <Gauge :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">KILOMETRAJE</span>
              <p class="vd-bento-value">{{ vehicle.kilometraje_actual || 0 }} km</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <ShieldCheck :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">ESTADO</span>
              <p class="vd-bento-value" style="text-transform: capitalize;">{{ vehicle.estado }}</p>
            </div>
          </div>
          <div class="vd-bento-card">
            <Zap :size="22" class="vd-bento-icon" />
            <div class="vd-bento-info">
              <span class="vd-bento-label">CATEGORÍA</span>
              <p class="vd-bento-value">{{ vehicle.es_premium ? 'Premium' : 'Estándar' }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ─── TWO COLUMN CONTENT ─── -->
      <div class="vd-content-grid">
        <!-- LEFT COLUMN -->
        <div class="vd-left">




        </div>

        <!-- RIGHT COLUMN — BOOKING SIDEBAR -->
        <div class="vd-right" id="booking-section">
          <div class="vd-booking-card">
            <div class="vd-booking-header">
              <h3>Reservar este vehículo</h3>
              <div class="vd-booking-price">
                <span class="vd-bp-amount">${{ Math.round(vehicle.tarifa_diaria) }}</span>
                <span class="vd-bp-period">/día</span>
              </div>
            </div>

            <!-- Dates -->
            <div class="vd-form-group">
              <label><Calendar :size="14" /> Fecha de Recogida</label>
              <input
                v-model="bookingForm.fecha_inicio"
                type="date"
                :min="todayStr"
                required
              />
            </div>
            <div class="vd-form-group">
              <label><Calendar :size="14" /> Fecha de Entrega</label>
              <input
                v-model="bookingForm.fecha_fin"
                type="date"
                :min="bookingForm.fecha_inicio || todayStr"
                required
              />
            </div>

            <!-- Location with Map Integration -->
            <div class="vd-location-section">
              <div class="vd-picker-header">
                <label><MapPin :size="14" /> Ubicación en el Mapa</label>
                <div class="vd-picker-tabs">
                  <button 
                    @click="activeLocationType = 'recogida'" 
                    :class="{ active: activeLocationType === 'recogida' }"
                    class="vd-tab-btn"
                    type="button"
                  >
                    Recogida
                  </button>
                  <button 
                    @click="activeLocationType = 'entrega'" 
                    :class="{ active: activeLocationType === 'entrega' }"
                    class="vd-tab-btn"
                    type="button"
                  >
                    Entrega
                  </button>
                </div>
              </div>
              
              <div class="vd-map-wrapper">
                <div ref="mapContainer" class="vd-map-instance"></div>
                <div class="vd-map-overlay">
                  <div class="vd-map-hint glass-panel">
                    <Info :size="12" />
                    <span>Pulsa el mapa para fijar la {{ activeLocationType }}</span>
                  </div>
                </div>
                <!-- Location Button -->
                <button 
                  class="vd-my-location-btn" 
                  @click="useCurrentLocation" 
                  type="button"
                  title="Usar mi ubicación actual"
                >
                  <LocateFixed :size="18" />
                </button>
              </div>

              <div class="vd-location-inputs">
                <div v-show="activeLocationType === 'recogida'" class="vd-form-group animate-in">
                  <label>Punto de Recogida</label>
                  <input 
                    v-model="bookingForm.lugar_recogida"
                    type="text"
                    placeholder="Calle, número, colonia..."
                  />
                </div>
                <div v-show="activeLocationType === 'entrega'" class="vd-form-group animate-in">
                  <label>Punto de Entrega</label>
                  <input 
                    v-model="bookingForm.lugar_entrega"
                    type="text"
                    placeholder="Calle, número, colonia..."
                  />
                </div>
              </div>
            </div>

            <!-- Chofer Toggle -->
            <label class="vd-toggle-card" :class="{ active: bookingForm.chofer }">
              <input type="checkbox" v-model="bookingForm.chofer" hidden />
              <div class="vd-toggle-check">
                <CheckCircle2 v-if="bookingForm.chofer" :size="18" />
              </div>
              <div class="vd-toggle-info">
                <span class="vd-toggle-label">Solicitar Chofer</span>
                <span class="vd-toggle-desc">Conductor certificado (+$20/día)</span>
              </div>
            </label>

            <!-- Notes -->
            <div class="vd-form-group">
              <label>Notas especiales</label>
              <textarea
                v-model="bookingForm.solicitudes_especiales"
                rows="2"
                placeholder="Ej: Silla para bebé, portaequipajes..."
              ></textarea>
            </div>

            <!-- Promo -->
            <div class="vd-promo-row">
              <input
                v-model="bookingForm.codigo_promocion"
                type="text"
                placeholder="Código promo"
              />
              <button class="vd-promo-btn">Aplicar</button>
            </div>

            <!-- Summary -->
            <div class="vd-summary-divider"></div>
            <div class="vd-summary-rows">
              <div class="vd-sum-row">
                <span>Tarifa por día</span>
                <span>${{ Math.round(vehicle.tarifa_diaria) }}</span>
              </div>
              <div class="vd-sum-row">
                <span>Días totales</span>
                <span>{{ totalDays || '—' }}</span>
              </div>
              <div v-if="bookingForm.chofer" class="vd-sum-row accent">
                <span>Servicio de chofer</span>
                <span>+${{ 20 * totalDays }}/total</span>
              </div>
              <div class="vd-sum-row total">
                <span>Pago total estimado</span>
                <span>${{ estimatedTotal || '—' }}</span>
              </div>
            </div>

            <!-- Error -->
            <div v-if="bookingError" class="vd-booking-error">{{ bookingError }}</div>

            <!-- Submit -->
            <button
              @click="submitBooking"
              :disabled="submitting || !totalDays"
              class="vd-book-btn"
            >
              <Zap v-if="!submitting" :size="18" fill="currentColor" />
              <span>{{ submitting ? 'Procesando...' : 'Confirmar Reserva' }}</span>
            </button>

            <div class="vd-safety">
              <Info :size="14" />
              <p>Tu pago será procesado manualmente por seguridad después de confirmar la disponibilidad.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── RELATED VEHICLES ─── -->
      <section v-if="relatedVehicles.length" class="vd-related" :ref="registerSection">
        <div class="vd-related-header">
          <h3 class="vd-section-title">También te puede interesar</h3>
          <div class="vd-related-nav">
            <button @click="scrollRelated(-1)" class="vd-scroll-btn"><ChevronLeft :size="20" /></button>
            <button @click="scrollRelated(1)" class="vd-scroll-btn"><ChevronRight :size="20" /></button>
          </div>
        </div>
        <div class="vd-related-scroll" ref="relatedScrollEl">
          <router-link
            v-for="v in relatedVehicles"
            :key="v.id"
            :to="'/vehiculo/' + v.id"
            class="vd-related-card"
          >
            <div class="vd-rel-img-wrap">
              <img :src="getImageUrl(v.foto_principal)" :alt="v.marca" />
            </div>
            <div class="vd-rel-info">
              <span class="vd-rel-cat">{{ v.categoria || 'Turismo' }}</span>
              <h4>{{ v.marca }} {{ v.modelo }}</h4>
              <div class="vd-rel-bottom">
                <span class="vd-rel-price">${{ Math.round(v.tarifa_diaria) }}/día</span>
                <ArrowRight :size="16" />
              </div>
            </div>
          </router-link>
        </div>
      </section>
    </div>

    <ClientFooter />
  </div>
</template>

<style scoped>
/* ═══════════════════════════════════════════
   BASE LAYOUT
   ═══════════════════════════════════════════ */
.client-layout {
  min-height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  padding-top: 80px;
}

.vd-page {
  min-height: 100vh;
  padding-bottom: 2rem;
}

/* ═══ ANIMATIONS ═══ */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes pulseGlow {
  0%, 100% { box-shadow: 0 8px 25px var(--accent-glow); }
  50% { box-shadow: 0 8px 40px rgba(99, 102, 241, 0.5); }
}
@keyframes shimmer {
  from { background-position: -400px 0; }
  to { background-position: 400px 0; }
}

.vd-section,
.vd-bento,
.vd-related {
  opacity: 0;
  transform: translateY(24px);
  transition: all 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}
.vd-section.visible,
.vd-bento.visible,
.vd-related.visible {
  opacity: 1;
  transform: translateY(0);
}

/* ═══ LOADING ═══ */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 2rem;
}
.loading-grid {
  max-width: 1400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.skeleton {
  border-radius: 20px;
  background: linear-gradient(90deg, var(--bg-secondary) 25%, var(--bg-surface) 50%, var(--bg-secondary) 75%);
  background-size: 800px 100%;
  animation: shimmer 1.5s infinite linear;
}
.hero-skel { height: 450px; }
.skeleton-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
.skel-sm { height: 100px; }

/* ═══ ERROR ═══ */
.error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  padding: 2rem;
}
.error-card {
  text-align: center;
  padding: 3rem;
  max-width: 450px;
}
.error-card h3 { font-size: 1.75rem; margin-bottom: 1rem; }
.error-card p { color: var(--text-secondary); margin-bottom: 2rem; }

/* ═══════════════════════════════════════════
   HERO — SPLIT SCREEN
   ═══════════════════════════════════════════ */
.vd-hero {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
}
.vd-hero-inner {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 3rem;
  align-items: center;
}

/* Gallery */
.vd-hero-image { position: relative; }
.vd-gallery-wrap {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  aspect-ratio: 16/10;
  background: var(--bg-surface);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
.vd-main-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vd-img-overlay-top {
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  right: 1.25rem;
  display: flex;
  justify-content: space-between;
  z-index: 5;
}
.vd-back-btn,
.vd-wish-btn {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.vd-back-btn:hover { background: var(--bg-surface); }
.vd-wish-btn:hover { color: #ef4444; }
.vd-wish-btn.active { color: #ef4444; background: rgba(239, 68, 68, 0.1); }

.vd-gallery-nav {
  position: absolute;
  bottom: 1.25rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1rem;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  padding: 0.5rem 1rem;
  border-radius: 99px;
  border: 1px solid var(--glass-border);
}
.vd-nav-btn {
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  padding: 0;
}
.vd-img-counter {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-secondary);
}

/* Hero Info */
.vd-hero-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.vd-category {
  color: var(--accent-primary);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.vd-title {
  font-size: 2.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
}
.vd-year {
  font-size: 1.1rem;
  color: var(--text-muted);
  font-weight: 500;
}
.vd-rating-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
.vd-rating-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--accent-glow);
  color: var(--accent-primary);
  padding: 0.35rem 0.75rem;
  border-radius: 99px;
  font-weight: 800;
  font-size: 0.85rem;
}
.vd-reviews-count {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.vd-price-hero {
  display: flex;
  align-items: baseline;
  gap: 0.15rem;
  margin-top: 0.75rem;
}
.vd-currency { font-size: 1.1rem; font-weight: 700; color: var(--accent-primary); }
.vd-amount { font-size: 3rem; font-weight: 800; letter-spacing: -0.02em; }
.vd-period { font-size: 1rem; color: var(--text-muted); font-weight: 500; }

.vd-hero-badges {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
}
.vd-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
}
.vd-badge svg { color: var(--success); }

.vd-mobile-cta {
  display: none;
}

/* ═══════════════════════════════════════════
   BENTO SPECS
   ═══════════════════════════════════════════ */
.vd-bento {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1.5rem 2rem;
}
.vd-bento-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}
.vd-bento-card {
  background: var(--bg-secondary);
  padding: 1.4rem;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  border: 1px solid var(--border-color);
}
.vd-bento-icon { color: var(--accent-primary); }
.vd-bento-info { display: flex; flex-direction: column; gap: 0.15rem; }
.vd-bento-label {
  font-size: 0.6rem;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}
.vd-bento-value {
  font-weight: 700;
  font-size: 1rem;
}

/* ═══════════════════════════════════════════
   TWO COLUMN CONTENT
   ═══════════════════════════════════════════ */
.vd-content-grid {
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 3rem;
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 1.5rem 4rem;
}

/* LEFT */
.vd-left { display: flex; flex-direction: column; gap: 0.5rem; }

.vd-section {
  padding: 2rem 0;
}
.vd-section-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin-bottom: 1.25rem;
}
.vd-description {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: var(--text-secondary);
  line-height: 1.7;
  font-size: 0.95rem;
}

/* Amenities */
.vd-amenities-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.85rem;
}
.vd-amenity-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.9rem 1.1rem;
  border-radius: 12px;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
  border: 1px solid var(--border-color);
  transition: border-color 0.2s;
}
.vd-amenity-item svg { color: var(--success); flex-shrink: 0; }

/* Reviews */
.vd-reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.75rem;
}
.vd-rating-big {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--accent-glow);
  color: var(--accent-primary);
  padding: 0.4rem 0.85rem;
  border-radius: 99px;
  font-weight: 800;
  font-size: 0.9rem;
}

/* Rating Breakdown */
.vd-rating-breakdown {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-bottom: 2rem;
  max-width: 350px;
}
.vd-bar-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.vd-bar-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  width: 2rem;
  text-align: right;
}
.vd-bar-track {
  flex: 1;
  height: 6px;
  background: var(--bg-surface);
  border-radius: 99px;
  overflow: hidden;
}
.vd-bar-fill {
  height: 100%;
  background: linear-gradient(to right, var(--accent-primary), var(--accent-secondary));
  border-radius: 99px;
  transition: width 1s cubic-bezier(0.22, 1, 0.36, 1);
}
.vd-bar-pct {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-muted);
  width: 2.5rem;
}

/* Review Cards */
.vd-reviews-list { display: flex; flex-direction: column; gap: 1.25rem; }
.vd-review-card {
  background: var(--bg-surface);
  padding: 1.5rem;
  border-radius: 16px;
  border: 1px solid var(--border-color);
}
.vd-review-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.85rem;
}
.vd-user { display: flex; align-items: center; gap: 0.75rem; }
.vd-avatar {
  width: 38px;
  height: 38px;
  border-radius: 99px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.85rem;
}
.vd-user-name {
  font-weight: 700;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.vd-verified { color: var(--accent-primary); }
.vd-user-time { font-size: 0.75rem; color: var(--text-muted); }
.vd-stars { color: var(--accent-primary); display: flex; gap: 1px; }
.vd-review-text {
  font-style: italic;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

/* ═══════════════════════════════════════════
   BOOKING SIDEBAR
   ═══════════════════════════════════════════ */
.vd-right { align-self: start; }

.vd-booking-card {
  position: sticky;
  top: 100px;
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vd-booking-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}
.vd-booking-header h3 { font-size: 1.1rem; font-weight: 700; }
.vd-bp-amount { font-size: 1.5rem; font-weight: 800; }
.vd-bp-period { color: var(--text-muted); font-size: 0.85rem; }

.vd-form-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.vd-form-group label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}
.vd-form-group label svg { color: var(--accent-primary); }

.vd-form-group input,
.vd-form-group select,
.vd-form-group textarea {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.75rem 1rem;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
  font-size: 0.9rem;
  font-family: inherit;
}
.vd-form-group input:focus,
.vd-form-group select:focus,
.vd-form-group textarea:focus {
  border-color: var(--accent-primary);
}

/* Toggle Card */
.vd-toggle-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: all 0.2s;
}
.vd-toggle-card:hover { border-color: var(--text-muted); }
.vd-toggle-card.active {
  border-color: var(--accent-primary);
  background: rgba(99, 102, 241, 0.05);
}
.vd-toggle-check {
  width: 22px;
  height: 22px;
  border: 2px solid var(--border-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}
.vd-toggle-card.active .vd-toggle-check {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}
.vd-toggle-label { font-weight: 700; font-size: 0.9rem; }
.vd-toggle-desc { font-size: 0.78rem; color: var(--text-muted); }
.vd-toggle-info { display: flex; flex-direction: column; gap: 0.15rem; }

/* Promo */
.vd-promo-row {
  display: flex;
  gap: 0.75rem;
}
.vd-promo-row input {
  flex: 1;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.7rem 1rem;
  color: var(--text-primary);
  outline: none;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.85rem;
  font-family: inherit;
}
.vd-promo-row input:focus { border-color: var(--accent-primary); }
.vd-promo-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 0.7rem 1rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.vd-promo-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: var(--accent-primary);
}

/* Summary */
.vd-summary-divider {
  width: 100%;
  height: 1px;
  background: var(--border-color);
  margin: 0.25rem 0;
}
.vd-summary-rows {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.vd-sum-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: var(--text-secondary);
}
.vd-sum-row.accent {
  color: var(--accent-primary);
  font-weight: 600;
}
.vd-sum-row.total {
  border-top: 1px solid var(--border-color);
  padding-top: 0.75rem;
  margin-top: 0.25rem;
  color: var(--text-primary);
  font-weight: 800;
  font-size: 1.15rem;
}

.vd-booking-error {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  padding: 0.65rem 1rem;
  border-radius: 10px;
  font-size: 0.85rem;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

/* ═══════════════════════════════════════════
   LOCATION PICKER & MAP
   ═══════════════════════════════════════════ */
.vd-location-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.vd-picker-header {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.vd-picker-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  background: var(--bg-secondary);
  padding: 0.35rem;
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.vd-tab-btn {
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.vd-tab-btn.active {
  background: var(--bg-surface);
  color: var(--accent-primary);
  box-shadow: var(--shadow-sm);
}

.vd-map-wrapper {
  position: relative;
  height: 220px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.vd-map-instance {
  width: 100%;
  height: 100%;
  z-index: 1;
}

.vd-map-overlay {
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  z-index: 10;
  pointer-events: none;
}

.vd-my-location-btn {
  position: absolute;
  bottom: 20px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 8px;
  border: 2px solid rgba(0,0,0,0.2);
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

.vd-my-location-btn:hover {
  background: #f4f4f4;
  color: var(--accent-primary);
}

[data-theme="dark"] .vd-my-location-btn {
  background: var(--bg-surface);
  border-color: var(--border-color);
  color: var(--text-primary);
}

.vd-map-hint {
  padding: 0.4rem 0.8rem;
  font-size: 0.7rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: rgba(10, 10, 15, 0.8);
  border-radius: 99px;
  color: var(--text-secondary);
}

.vd-location-inputs {
  min-height: 70px;
}

.animate-in {
  animation: slideFadeIn 0.3s ease-out;
}

@keyframes slideFadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Custom Marker Styles (used in JS) */
:deep(.map-marker) {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 3px solid white;
  box-shadow: 0 0 10px rgba(0,0,0,0.3);
  position: relative;
}
:deep(.map-marker.start) { background: #6366f1; }
:deep(.map-marker.end) { background: #10b981; }
:deep(.marker-dot) {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
}

/* Fix Leaflet attribution link color */
:deep(.leaflet-control-attribution) {
  background: var(--bg-secondary) !important;
  color: var(--text-muted) !important;
  font-size: 0.6rem !important;
}
:deep(.leaflet-control-attribution a) {
  color: var(--accent-primary) !important;
}

/* Adjust sticky booking card for new height */
.vd-booking-card {
  position: sticky;
  top: 100px;
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  padding: 1.5rem 2rem; /* Reduced top/bottom padding slightly */
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  gap: 0.85rem; /* Reduced gap slightly */
}
.vd-book-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}
.vd-book-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  animation: none;
}

.vd-safety {
  display: flex;
  gap: 0.6rem;
  color: var(--text-muted);
  font-size: 0.72rem;
  line-height: 1.4;
  margin-top: 0.25rem;
}
.vd-safety svg { flex-shrink: 0; margin-top: 1px; }

/* ═══════════════════════════════════════════
   RELATED VEHICLES
   ═══════════════════════════════════════════ */
.vd-related {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem 5rem;
  border-top: 1px solid var(--border-color);
}
.vd-related-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.75rem;
}
.vd-related-nav { display: flex; gap: 0.5rem; }
.vd-scroll-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.vd-scroll-btn:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.vd-related-scroll {
  display: flex;
  gap: 1.5rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: 1rem;
  -webkit-overflow-scrolling: touch;
}
.vd-related-scroll::-webkit-scrollbar { display: none; }
.vd-related-scroll { -ms-overflow-style: none; scrollbar-width: none; }

.vd-related-card {
  min-width: 310px;
  scroll-snap-align: start;
  flex-shrink: 0;
  border-radius: 20px;
  overflow: hidden;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  text-decoration: none;
  color: inherit;
}
.vd-rel-img-wrap {
  height: 180px;
  overflow: hidden;
}
.vd-rel-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.vd-rel-info { padding: 1.25rem; }
.vd-rel-cat {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--accent-primary);
  letter-spacing: 0.05em;
}
.vd-rel-info h4 {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0.35rem 0 1rem;
}
.vd-rel-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.vd-rel-price {
  font-weight: 800;
  color: var(--accent-primary);
  font-size: 1.05rem;
}
.vd-rel-bottom svg { color: var(--accent-primary); }

/* ═══════════════════════════════════════════
   SUCCESS OVERLAY
   ═══════════════════════════════════════════ */
.success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 15, 0.85);
  backdrop-filter: blur(12px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.success-card {
  text-align: center;
  padding: 4rem;
  border-radius: 32px;
  max-width: 480px;
  background: var(--bg-surface);
  border: 1px solid var(--accent-primary);
  box-shadow: 0 20px 60px rgba(99, 102, 241, 0.15);
}
.success-icon-wrap { color: var(--success); margin-bottom: 1.5rem; }
.success-card h2 {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.75rem;
}
.success-card p { color: var(--text-secondary); margin-bottom: 1.5rem; }
.countdown-text {
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.85rem;
}

.overlay-enter-active { transition: all 0.4s ease-out; }
.overlay-leave-active { transition: all 0.3s ease-in; }
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}
.overlay-enter-from .success-card,
.overlay-leave-to .success-card {
  transform: scale(0.9);
}

/* ═══════════════════════════════════════════
   RESPONSIVE
   ═══════════════════════════════════════════ */
@media (max-width: 1100px) {
  .vd-hero-inner {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  .vd-title { font-size: 2.25rem; }
  .vd-amount { font-size: 2.25rem; }

  .vd-bento-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .vd-content-grid {
    grid-template-columns: 1fr;
  }

  .vd-right { order: -1; }

  .vd-booking-card {
    position: static;
  }

  .vd-mobile-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    margin-top: 1rem;
    padding: 1rem;
    border-radius: 14px;
    background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
    color: white;
    font-weight: 800;
    text-decoration: none;
    font-size: 1rem;
    box-shadow: 0 8px 25px var(--accent-glow);
  }
}

@media (max-width: 600px) {
  .vd-hero { padding: 1rem; }
  .vd-title { font-size: 1.75rem; }
  .vd-amount { font-size: 2rem; }
  .vd-bento-grid { grid-template-columns: repeat(2, 1fr); }
  .vd-amenities-grid { grid-template-columns: 1fr; }
  .vd-content-grid { padding: 1rem; }
  .vd-hero-badges { gap: 0.5rem; }
  .vd-badge { font-size: 0.7rem; padding: 0.35rem 0.65rem; }
}
</style>
