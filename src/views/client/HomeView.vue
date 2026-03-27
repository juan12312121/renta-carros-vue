<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import VehicleCard from '../../components/VehicleCard.vue'
import { Search, Filter, SlidersHorizontal, Car } from 'lucide-vue-next'
import { vehiculoService } from '../../services/vehiculoService'
import type { Vehiculo } from '../../models'

const vehiculos = ref<Vehiculo[]>([])
const loading = ref(false)
const error = ref('')

// Filters
const search = ref('')
const selectedCategory = ref('todos')
const selectedFuel = ref('todos')
const selectedTrans = ref('todos')
const sortBy = ref('recientes')

async function fetchVehiculos() {
  loading.value = true
  try {
    vehiculos.value = await vehiculoService.listarCliente()
  } catch (e: any) {
    error.value = 'No se pudieron cargar los vehículos.'
  } finally {
    loading.value = false
  }
}

const filteredVehiculos = computed(() => {
  let list = vehiculos.value
  
  if (selectedCategory.value !== 'todos') {
    list = list.filter(v => v.categoria?.toLowerCase() === selectedCategory.value.toLowerCase())
  }
  
  if (selectedFuel.value !== 'todos') {
    list = list.filter(v => v.tipo_combustible?.toLowerCase() === selectedFuel.value.toLowerCase())
  }
  
  if (selectedTrans.value !== 'todos') {
    list = list.filter(v => v.transmision?.toLowerCase() === selectedTrans.value.toLowerCase())
  }
  
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(v => 
      v.marca.toLowerCase().includes(q) || 
      v.modelo.toLowerCase().includes(q)
    )
  }

  if (sortBy.value === 'recientes') {
    list.sort((a, b) => b.id - a.id)
  } else if (sortBy.value === 'precio-asc') {
    list.sort((a, b) => a.tarifa_diaria - b.tarifa_diaria)
  } else if (sortBy.value === 'precio-desc') {
    list.sort((a, b) => b.tarifa_diaria - a.tarifa_diaria)
  }
  
  return list
})



onMounted(fetchVehiculos)

</script>

<template>
  <div class="client-layout">
    <ClientNavbar />
    
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Encuentra el auto perfecto para tu <span>próxima aventura</span></h1>
        <p class="hero-subtitle">Reserva en minutos, disfruta por días. Flota premium disponible para ti.</p>
        
        <div class="search-bar-wrap glass-panel">
          <div class="search-input">
            <Search :size="20" class="icon" />
            <input v-model="search" type="text" placeholder="¿Qué marca o modelo buscas?" />
          </div>
          <div class="divider"></div>
          <div class="search-select">
            <Filter :size="18" class="icon" />
            <select v-model="selectedCategory">
              <option value="todos">Todas las categorías</option>
              <option value="sedan">Sedán</option>
              <option value="suv">SUV</option>
              <option value="deportivo">Deportivo</option>
              <option value="lujo">Lujo</option>
            </select>
          </div>
            <router-link to="/vehiculos" class="btn-search">Buscar Ahora</router-link>
        </div>
      </div>
      <div class="hero-bg-overlay"></div>
    </section>

    <!-- Recent Section -->
    <section id="lo-mas-reciente" class="catalog-section">
      <div class="section-container">
        

        <div class="catalog-header">
          <div class="header-left">
            <h2>Nuestra Flota <span>Lo más reciente</span></h2>
            <p>{{ filteredVehiculos.length }} vehículos disponibles</p>
          </div>
          <div class="header-right">
            <div class="sort-wrap">
              <SlidersHorizontal :size="16" />
              <select v-model="sortBy">
                <option value="recientes">Lo más reciente</option>
                <option value="precio-asc">Precio: Menor a Mayor</option>
                <option value="precio-desc">Precio: Mayor a Menor</option>
              </select>
            </div>
          </div>
        </div>

        <div v-if="loading" class="loading-grid">
          <div v-for="i in 6" :key="i" class="skeleton-card"></div>
        </div>

        <div v-else class="car-grid">
          <VehicleCard
            v-for="v in filteredVehiculos"
            :key="v.id"
            :vehicle="v"
            :showPromo="true"
          />
        </div>

        <div v-if="!loading && filteredVehiculos.length === 0" class="empty-state">
          <Car :size="48" />
          <h3>No encontramos resultados</h3>
          <p>Prueba con otros filtros o términos de búsqueda</p>
          <button @click="search = ''; selectedCategory = 'todos'; selectedFuel = 'todos'; selectedTrans = 'todos'" class="btn-text">Limpiar filtros</button>
        </div>
      </div>
    </section>



    <ClientFooter />
  </div>
</template>

<style scoped>
.client-layout { min-height: 100vh; background: var(--bg-primary); color: var(--text-primary); padding-top: 80px; }
.section-container { max-width: 1400px; margin: 0 auto; padding: 0 1.5rem; }

/* Hero */
.hero-section {
  position: relative;
  height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 1.5rem;
  overflow: hidden;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-color);
}

.hero-content { position: relative; z-index: 10; max-width: 800px; }

.hero-title { font-size: 3.5rem; font-weight: 800; line-height: 1.1; margin-bottom: 1.5rem; letter-spacing: -0.02em; color: var(--text-primary); }
.hero-title span { color: var(--accent-primary); }
.hero-subtitle { font-size: 1.25rem; color: var(--text-secondary); margin-bottom: 3rem; }

.search-bar-wrap {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-radius: 20px;
  background: white;
  backdrop-filter: blur(10px);
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  gap: 1rem;
}

.search-input { flex: 2; display: flex; align-items: center; gap: 0.75rem; padding: 0 1rem; }
.search-input input { background: transparent; border: none; color: var(--text-primary); width: 100%; outline: none; font-size: 1rem; }
.search-select { flex: 1; display: flex; align-items: center; gap: 0.5rem; padding: 0 1rem; }
.search-select select { background: transparent; border: none; color: var(--text-primary); cursor: pointer; outline: none; font-size: 0.95rem; width: 100%; }
.divider { width: 1px; height: 30px; background: var(--border-color); }
.icon { color: var(--accent-primary); }

.btn-search {
  background: var(--accent-primary);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
}
.btn-search:hover { filter: brightness(1.1); }

/* Advanced Filters Bar */
.advanced-filters-bar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.5rem;
  background: var(--bg-surface);
  border-radius: 20px;
  border: 1px solid var(--border-color);
  margin-bottom: 3rem;
  position: sticky;
  top: 90px;
  z-index: 50;
}

.filter-group-main {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.main-search-input {
  flex: 1;
  background: transparent;
  border: none;
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--text-primary);
  outline: none;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.5rem;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-item label {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.05em;
}

.filter-item select {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  padding: 0.6rem;
  border-radius: 10px;
  color: var(--text-primary);
  font-weight: 500;
  outline: none;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-item select:hover { border-color: var(--accent-primary); }

.btn-reset {
  background: linear-gradient(135deg, #ff4d4d, #ff1a1a);
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 4px 12px rgba(255, 26, 26, 0.2);
}

.btn-reset:hover {
  transform: scale(1.1) rotate(180deg);
  box-shadow: 0 6px 15px rgba(255, 26, 26, 0.4);
  background: linear-gradient(135deg, #ff1a1a, #cc0000);
}

.btn-reset:active {
  transform: scale(0.95);
}

@media (min-width: 900px) {
  .advanced-filters-bar {
    flex-direction: row;
    align-items: center;
    padding: 1rem 1.5rem;
  }
  .filter-group-main { border-bottom: none; border-right: 1px solid var(--border-color); padding-bottom: 0; padding-right: 1.5rem; flex: 1; }
  .filters-grid { flex: 2; margin-left: 1rem; }
  .btn-reset { position: static; }
}

/* Catalog */
.catalog-section { padding: 5rem 0; background: var(--bg-primary); }
.catalog-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 3rem; }
.catalog-header h2 { font-size: 2.25rem; font-weight: 800; margin-bottom: 0.5rem; color: var(--text-primary); }
.catalog-header h2 span { color: var(--accent-primary); }
.catalog-header p { color: var(--text-secondary); }

.sort-wrap { display: flex; align-items: center; gap: 0.75rem; background: var(--bg-surface); padding: 0.6rem 1rem; border-radius: 10px; border: 1px solid var(--border-color); }
.sort-wrap select { background: transparent; border: none; color: var(--text-primary); font-size: 0.9rem; cursor: pointer; outline: none; }

.car-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 2rem; }

.car-card {
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
}
.car-card:hover { border-color: var(--accent-primary); }

.car-image-wrap { position: relative; height: 240px; overflow: hidden; }
.car-img { width: 100%; height: 100%; object-fit: cover; }

.promo-tag { position: absolute; top: 1.25rem; left: 1.25rem; background: #ef4444; color: white; padding: 0.35rem 0.85rem; border-radius: 30px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; }
.wishlist-btn { position: absolute; top: 1.1rem; right: 1.1rem; width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.8); backdrop-filter: blur(8px); border: 1px solid var(--border-color); color: var(--text-primary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.wishlist-btn:hover { background: white; color: #ef4444; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }

.car-content { padding: 1.75rem; }
.car-type { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--accent-primary); letter-spacing: 0.05em; margin-bottom: 0.5rem; }
.car-title { font-size: 1.35rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--text-primary); }
.car-title span { color: var(--text-muted); font-weight: 500; font-size: 1rem; margin-left: 0.5rem; }

.car-specs { display: flex; gap: 1.25rem; margin-bottom: 1.75rem; padding-bottom: 1.75rem; border-bottom: 1px solid var(--border-color); }
.spec-item { display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.9rem; }

.car-footer { display: flex; justify-content: space-between; align-items: center; }
.price-wrap { display: flex; align-items: baseline; gap: 0.2rem; }
.currency { font-size: 1rem; font-weight: 700; color: var(--accent-primary); }
.amount { font-size: 1.75rem; font-weight: 800; color: var(--text-primary); }
.period { font-size: 0.9rem; color: var(--text-muted); }

.btn-book {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--accent-primary);
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.9rem;
}
.btn-book:hover { filter: brightness(1.1); }

/* Features */
.features-section { padding: 5rem 0; border-top: 1px solid var(--border-color); background: var(--bg-surface); }
.features-section .section-container { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3rem; }
.feature-card { text-align: center; }
.f-icon { width: 60px; height: 60px; background: var(--accent-glow); border-radius: 20px; color: var(--accent-primary); display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; outline: 1px solid var(--border-color); }
.feature-card h4 { font-size: 1.25rem; margin-bottom: 1rem; color: var(--text-primary); }
.feature-card p { color: var(--text-secondary); line-height: 1.6; }

/* Testimonials */
.testimonials-section { padding: 8rem 0; background: var(--bg-primary); }
.section-header.centered { text-align: center; margin-bottom: 4rem; }
.section-header h2 { font-size: 2.5rem; font-weight: 800; color: var(--text-primary); }
.section-header span { color: var(--accent-primary); }
.badge { display: inline-block; background: var(--accent-glow); color: var(--accent-primary); padding: 0.4rem 1rem; border-radius: 30px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; margin-bottom: 1rem; }

.testimonials-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
.testimonial-card { padding: 2.5rem; border-radius: 24px; }
.stars { display: flex; gap: 4px; margin-bottom: 1.5rem; }
.testimonial-card p { font-size: 1.1rem; line-height: 1.6; font-style: italic; color: var(--text-primary); margin-bottom: 2rem; }
.testimonial-card .user-info { display: flex; align-items: center; gap: 1rem; }
.testimonial-card .avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--accent-glow); color: var(--accent-primary); display: flex; align-items: center; justify-content: center; }
.testimonial-card strong { display: block; color: var(--text-primary); }
.testimonial-card span { font-size: 0.85rem; color: var(--text-muted); }

/* FAQ */
.faq-section { padding: 8rem 0; background: var(--bg-surface); border-top: 1px solid var(--border-color); }
.section-container.small { max-width: 800px; }
.faq-list { display: flex; flex-direction: column; gap: 1rem; }
.faq-item { border-radius: 16px; overflow: hidden; transition: all 0.3s; }
.faq-q { padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; cursor: pointer; font-weight: 700; color: var(--text-primary); }
.faq-item.active { border-color: var(--accent-primary); box-shadow: var(--shadow-md); }
.faq-item.active .chevron { transform: rotate(180deg); color: var(--accent-primary); }
.faq-a { padding: 0 2rem 1.5rem; color: var(--text-secondary); line-height: 1.6; }

@media (max-width: 1000px) {
  .hero-title { font-size: 2.5rem; }
  .features-section .section-container { grid-template-columns: 1fr; gap: 3rem; }
  .car-grid { grid-template-columns: 1fr; }
  .testimonials-grid { grid-template-columns: 1fr; }
}
</style>
