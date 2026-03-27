<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import { 
  TicketPercent, 
  Calendar, 
  ChevronRight, 
  Car, 
  Zap, 
  Clock,
  Sparkles
} from 'lucide-vue-next'
import api from '../../api/axios'
import { getImageUrl } from '../../utils/imageUrl'

const promotions = ref<any[]>([])
const featuredVehicles = ref<any[]>([])
const loading = ref(true)



async function fetchData() {
  try {
    const [promoRes, vehicleRes] = await Promise.all([
      api.get('cliente/promociones/'),
      api.get('cliente/vehiculos/')
    ])
    promotions.value = promoRes.data.promociones
    // Simulate "offers" by taking the 4 cheapest vehicles or those marked as premium but with competitive prices
    const allVehicles = (vehicleRes.data.vehiculos || vehicleRes.data)
    featuredVehicles.value = [...allVehicles]
      .sort((a, b) => a.tarifa_diaria - b.tarifa_diaria)
      .slice(0, 4)
  } catch (e) {
    console.error('Error fetching offers:', e)
  } finally {
    loading.value = false
  }
}

function copyCode(code: string) {
  navigator.clipboard.writeText(code)
  alert('¡Código copiado al portapapeles!')
}

onMounted(fetchData)
</script>

<template>
  <div class="client-layout">
    <ClientNavbar />
    
    <main class="offers-page">
      <!-- Header -->
      <header class="offers-header">
        <div class="header-content">
          <div class="icon-bg"><TicketPercent :size="32" /></div>
          <h1>Ofertas y <span>Promociones</span></h1>
          <p>Ahorra en tu próximo viaje con nuestros códigos de descuento exclusivos y tarifas especiales de temporada.</p>
        </div>
      </header>

      <!-- Active Coupons -->
      <section class="coupons-section">
        <div class="section-title">
          <Sparkles class="icon" />
          <h2>Cupones <span>Disponibles</span></h2>
        </div>
        
        <div v-if="loading" class="loading-grid">
          <div v-for="i in 3" :key="i" class="coupon-skeleton skeleton"></div>
        </div>
        
        <div v-else-if="promotions.length > 0" class="coupons-grid">
          <div v-for="promo in promotions" :key="promo.id" class="coupon-card glass-panel-hover" @click="copyCode(promo.codigo)">
            <div class="coupon-left">
              <span class="discount-badge">
                {{ promo.tipo === 'porcentaje' ? '-' + Math.round(promo.valor) + '%' : '-$' + Math.round(promo.valor) }}
              </span>
              <div class="expiry">
                <Clock :size="14" /> Vence: {{ promo.vence }}
              </div>
            </div>
            <div class="coupon-body">
              <h3>{{ promo.descripcion || 'Descuento Especial' }}</h3>
              <div class="code-wrap">
                <span class="code">{{ promo.codigo }}</span>
                <span class="copy-label">Toca para copiar</span>
              </div>
            </div>
            <div class="circles-top"></div>
            <div class="circles-bottom"></div>
          </div>
        </div>

        <div v-else class="empty-state glass-panel">
          <TicketPercent :size="48" />
          <p>No hay cupones activos en este momento. ¡Vuelve pronto!</p>
        </div>
      </section>

      <!-- Best Deals (Vehicles) -->
      <section class="deals-section">
        <div class="section-title">
          <Zap class="icon" />
          <h2>Tarifas de <span>Ocasión</span></h2>
        </div>

        <div class="deals-grid">
          <router-link v-for="v in featuredVehicles" :key="v.id" :to="'/vehiculo/' + v.id" class="deal-card glass-panel-hover">
            <div class="deal-image">
              <img :src="getImageUrl(v.foto_principal)" :alt="v.marca" />
              <div class="price-tag">Desde ${{ Math.round(v.tarifa_diaria) }}</div>
            </div>
            <div class="deal-info">
              <div class="top">
                <h3>{{ v.marca }} {{ v.modelo }}</h3>
                <span class="year">{{ v.ano }}</span>
              </div>
              <div class="specs">
                <span><Car :size="14" /> {{ v.transmision }}</span>
                <span class="best-deal">¡Mejor Precio!</span>
              </div>
              <button class="btn-book">Ver Oferta <ChevronRight :size="16" /></button>
            </div>
          </router-link>
        </div>
      </section>

      <!-- Newsletter CTA -->
      <section class="newsletter-section">
        <div class="newsletter-card glass-panel animate-shine">
          <div class="nw-txt">
            <h2>¿Quieres más <span>descuentos</span>?</h2>
            <p>Suscríbete para recibir ofertas exclusivas directamente en tu correo.</p>
          </div>
          <div class="nw-form">
            <input type="email" placeholder="tu@email.com" />
            <button class="btn-primary">Suscribirme</button>
          </div>
        </div>
      </section>
    </main>

    <ClientFooter />
  </div>
</template>

<style scoped>
.offers-page { padding-top: 100px; color: var(--text-primary); }

/* Header */
.offers-header { padding: 4rem 2rem; text-align: center; background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.05), transparent); }
.icon-bg { 
  width: 64px; height: 64px; background: rgba(99, 102, 241, 0.1); 
  border-radius: 20px; color: var(--accent-primary); 
  display: flex; align-items: center; justify-content: center; 
  margin: 0 auto 1.5rem; 
}
.offers-header h1 { font-size: 3rem; font-weight: 800; margin-bottom: 1rem; }
.offers-header h1 span { color: var(--accent-primary); }
.offers-header p { color: var(--text-secondary); max-width: 600px; margin: 0 auto; font-size: 1.15rem; }

/* Section Generic */
.section-title { 
  max-width: 1200px; margin: 0 auto 2.5rem; 
  display: flex; align-items: center; gap: 0.75rem; 
  padding: 0 2rem;
}
.section-title .icon { color: var(--accent-primary); }
.section-title h2 { font-size: 1.75rem; }
.section-title h2 span { color: var(--accent-primary); }

/* Coupons */
.coupons-section { padding: 3rem 0; }
.coupons-grid { 
  max-width: 1200px; margin: 0 auto; 
  display: grid; grid-template-columns: repeat(2, 1fr); 
  gap: 2rem; padding: 0 2rem;
}

.coupon-card {
  display: flex; border-radius: 24px; overflow: hidden;
  position: relative; cursor: pointer; transition: all 0.3s;
  border: 2px dashed var(--border-color);
}
.coupon-left {
  background: var(--accent-primary); color: white;
  padding: 2rem; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 1rem;
  min-width: 160px;
}
.discount-badge { font-size: 2.25rem; font-weight: 900; }
.expiry { font-size: 0.75rem; opacity: 0.9; display: flex; align-items: center; gap: 4px; }

.coupon-body { padding: 2rem; flex: 1; display: flex; flex-direction: column; justify-content: center; }
.coupon-body h3 { font-size: 1.25rem; margin-bottom: 1rem; }
.code-wrap { 
  display: flex; flex-direction: column; gap: 0.25rem; 
}
.code { 
  font-family: monospace; font-size: 1.5rem; font-weight: 800; 
  color: var(--accent-primary); background: rgba(99, 102, 241, 0.05);
  padding: 0.5rem 1rem; border-radius: 10px; border: 1px solid rgba(99, 102, 241, 0.1);
  text-align: center;
}
.copy-label { font-size: 0.75rem; color: var(--text-muted); text-align: center; }

/* Circles effect for coupon */
.circles-top, .circles-bottom {
  position: absolute; left: 152px; width: 16px; height: 16px;
  background: var(--bg-primary); border-radius: 50%; z-index: 2;
}
.circles-top { top: -8px; }
.circles-bottom { bottom: -8px; }

/* Deals Grid */
.deals-section { padding: 5rem 0; background: var(--bg-secondary); }
.deals-grid {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem; padding: 0 2rem;
}

.deal-card { 
  border-radius: 20px; overflow: hidden; background: var(--bg-surface);
  text-decoration: none; border: 1px solid var(--border-color);
}
.deal-image { position: relative; height: 180px; }
.deal-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
.deal-card:hover .deal-image img { transform: scale(1.1); }
.price-tag {
  position: absolute; bottom: 12px; left: 12px;
  background: var(--accent-primary); color: white;
  padding: 0.4rem 0.8rem; border-radius: 30px;
  font-weight: 700; font-size: 0.85rem; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.deal-info { padding: 1.25rem; }
.deal-info .top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem; }
.deal-info h3 { font-size: 1rem; color: var(--text-primary); }
.deal-info .year { font-size: 0.75rem; color: var(--text-muted); }
.specs { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; font-size: 0.8rem; color: var(--text-secondary); }
.best-deal { color: #10b981; font-weight: 700; }

.btn-book {
  width: 100%; padding: 0.75rem; border-radius: 12px;
  background: rgba(99, 102, 241, 0.05); color: var(--accent-primary);
  border: 1px solid rgba(99, 102, 241, 0.1);
  font-weight: 700; font-size: 0.85rem; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 0.5rem;
  transition: all 0.2s;
}
.deal-card:hover .btn-book { background: var(--accent-primary); color: white; }

/* Newsletter */
.newsletter-section { padding: 5rem 2rem 8rem; }
.newsletter-card {
  max-width: 1000px; margin: 0 auto;
  padding: 4rem; border-radius: 40px;
  display: flex; align-items: center; justify-content: space-between; gap: 3rem;
}
.nw-txt h2 { font-size: 2.25rem; margin-bottom: 1rem; }
.nw-txt h2 span { color: var(--accent-primary); }
.nw-txt p { color: var(--text-secondary); font-size: 1.1rem; }

.nw-form { display: flex; gap: 1rem; flex: 1; max-width: 500px; }
.nw-form input { 
  flex: 1; padding: 1rem 1.5rem; border-radius: 15px;
  background: var(--bg-secondary); border: 1px solid var(--border-color);
  color: var(--text-primary); outline: none;
}
.nw-form .btn-primary { padding: 0 2rem; border-radius: 15px; font-weight: 700; white-space: nowrap; }

@media (max-width: 1024px) {
  .deals-grid { grid-template-columns: repeat(2, 1fr); }
  .newsletter-card { flex-direction: column; text-align: center; }
}
@media (max-width: 768px) {
  .coupons-grid { grid-template-columns: 1fr; }
  .coupon-card { flex-direction: column; }
  .coupon-left { min-width: 100%; padding: 1.5rem; }
  .circles-top, .circles-bottom { display: none; }
}
</style>
