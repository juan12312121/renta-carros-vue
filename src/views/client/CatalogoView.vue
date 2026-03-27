<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import VehicleCard from '../../components/VehicleCard.vue'
import {
  Search, Car, Check, RotateCcw
} from 'lucide-vue-next'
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

// Price Range
const priceRange = ref([0, 1000])
const maxPriceLimit = ref(1000)

async function fetchVehiculos() {
  loading.value = true
  try {
    const data = await vehiculoService.listarCliente()
    vehiculos.value = data
    
    // Set dynamic max price
    if (data.length > 0) {
      maxPriceLimit.value = Math.max(...data.map((v) => Number(v.tarifa_diaria)))
      priceRange.value[1] = maxPriceLimit.value
    }
  } catch (e: any) {
    error.value = 'No se pudieron cargar los vehículos.'
  } finally {
    loading.value = false
  }
}

const filteredVehiculos = computed(() => {
  let list = [...vehiculos.value]
  
  if (selectedCategory.value !== 'todos') {
    list = list.filter(v => v.categoria?.toLowerCase() === selectedCategory.value.toLowerCase())
  }
  
  if (selectedFuel.value !== 'todos') {
    list = list.filter(v => v.tipo_combustible?.toLowerCase() === selectedFuel.value.toLowerCase())
  }
  
  if (selectedTrans.value !== 'todos') {
    list = list.filter(v => v.transmision?.toLowerCase() === selectedTrans.value.toLowerCase())
  }

  list = list.filter(v => v.tarifa_diaria >= priceRange.value[0] && v.tarifa_diaria <= priceRange.value[1])
  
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

function resetFilters() {
  search.value = ''
  selectedCategory.value = 'todos'
  selectedFuel.value = 'todos'
  selectedTrans.value = 'todos'
  priceRange.value = [0, maxPriceLimit.value]
}

onMounted(fetchVehiculos)
</script>

<template>
  <div class="catalog-page">
    <ClientNavbar />
    
    <header class="catalog-hero">
      <div class="container">
        <h1 class="hero-title">Explora Nuestra <span>Flota Completa</span></h1>
        <p class="hero-text">Encuentra el vehículo ideal filtrando por tus preferencias exactas.</p>
      </div>
    </header>

    <main class="catalog-main container">
      <div class="catalog-layout">
        <!-- Sidebar Filters -->
        <aside class="catalog-sidebar">
          <div class="sidebar-card shadow-sm">
            <div class="sidebar-header">
              <h3>Filtros Avanzados</h3>
              <button @click="resetFilters" class="btn-reset-sidebar" title="Limpiar Filtros">
                <RotateCcw :size="16" />
                <span>Limpiar</span>
              </button>
            </div>

            <div class="filter-section">
              <label>Búsqueda</label>
              <div class="search-box">
                <Search :size="18" />
                <input v-model="search" type="text" placeholder="Marca o modelo..." />
              </div>
            </div>

            <div class="filter-section">
              <label>Rango de Precio (Día)</label>
              <div class="price-inputs">
                <span>${{ priceRange[0] }}</span>
                <input type="range" v-model.number="priceRange[1]" :min="0" :max="maxPriceLimit" step="10" />
                <span>${{ priceRange[1] }}</span>
              </div>
            </div>

            <div class="filter-section">
              <label>Categoría</label>
              <div class="filter-options">
                <button 
                  v-for="cat in ['todos', 'sedan', 'suv', 'deportivo', 'lujo']" 
                  :key="cat"
                  @click="selectedCategory = cat"
                  :class="['opt-btn', selectedCategory === cat && 'active']"
                >
                  {{ cat.charAt(0).toUpperCase() + cat.slice(1) }}
                  <Check v-if="selectedCategory === cat" :size="14" />
                </button>
              </div>
            </div>

            <div class="filter-section">
              <label>Transmisión</label>
              <select v-model="selectedTrans" class="custom-select">
                <option value="todos">Todos</option>
                <option value="manual">Manual</option>
                <option value="automatica">Automática</option>
              </select>
            </div>

            <div class="filter-section">
              <label>Combustible</label>
              <select v-model="selectedFuel" class="custom-select">
                <option value="todos">Todos</option>
                <option value="gasolina">Gasolina</option>
                <option value="diesel">Diesel</option>
                <option value="electrico">Eléctrico</option>
                <option value="hibrido">Híbrido</option>
              </select>
            </div>
          </div>
        </aside>

        <!-- Main Grid -->
        <div class="catalog-content">
          <div class="content-header">
            <p class="results-count">Mostrando <strong>{{ filteredVehiculos.length }}</strong> vehículos</p>
            <div class="sort-box">
              <label>Ordenar por:</label>
              <select v-model="sortBy">
                <option value="recientes">Más recientes</option>
                <option value="precio-asc">Precio: Bajo a Alto</option>
                <option value="precio-desc">Precio: Alto a Bajo</option>
              </select>
            </div>
          </div>

          <div v-if="loading" class="v-grid">
            <div v-for="i in 6" :key="i" class="v-skeleton shadow-sm"></div>
          </div>

          <div v-else-if="filteredVehiculos.length > 0" class="v-grid">
            <VehicleCard
              v-for="v in filteredVehiculos"
              :key="v.id"
              :vehicle="v"
              :showPromo="true"
            />
          </div>

          <div v-else class="v-empty">
            <Car :size="60" />
            <p>No hay vehículos que coincidan con estos filtros.</p>
            <button @click="resetFilters" class="btn-action">Restablecer Filtros</button>
          </div>
        </div>
      </div>
    </main>

    <ClientFooter />
  </div>
</template>

<style scoped>
.catalog-page { 
  background: var(--bg-primary); 
  min-height: 100vh; 
  padding-top: 80px;
  color: var(--text-primary);
  transition: background-color 0.3s ease;
}

.container { max-width: 1440px; margin: 0 auto; padding: 0 2rem; }

/* Hero */
.catalog-hero { 
  padding: 5rem 0 4rem; 
  text-align: center; 
  background: radial-gradient(circle at top, var(--accent-glow) 0%, transparent 70%);
}

.hero-title { 
  font-size: 3.5rem; 
  font-weight: 900; 
  margin-bottom: 1rem; 
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.hero-title span { 
  background: linear-gradient(to right, var(--accent-primary), var(--accent-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-text { 
  font-size: 1.25rem; 
  color: var(--text-secondary); 
  max-width: 700px; 
  margin: 0 auto;
  line-height: 1.6;
}

/* Layout */
.catalog-main { padding: 4rem 0 8rem; }
.catalog-layout { 
  display: grid; 
  grid-template-columns: 340px 1fr; 
  gap: 3.5rem; 
  align-items: start;
}

/* Sidebar Dashboard Style */
.sidebar-card { 
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  border-radius: 28px;
  padding: 2rem;
  position: sticky;
  top: 110px;
  box-shadow: var(--shadow-lg);
}

.sidebar-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 2.5rem; 
}

.sidebar-header h3 { 
  font-size: 1.25rem; 
  font-weight: 800; 
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.btn-reset-sidebar {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 12px;
  color: var(--danger);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.btn-reset-sidebar:hover {
  background: var(--danger);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 10px 20px -5px rgba(239, 68, 68, 0.4);
}

.filter-section { margin-bottom: 2.5rem; }
.filter-section label { 
  display: block; 
  font-size: 0.7rem; 
  font-weight: 800; 
  color: var(--text-muted); 
  text-transform: uppercase; 
  letter-spacing: 0.1em;
  margin-bottom: 1rem;
}

/* Search Box Premium */
.search-box { position: relative; }
.search-box svg { 
  position: absolute; 
  left: 16px; 
  top: 50%; 
  transform: translateY(-50%); 
  color: var(--accent-primary);
}
.search-box input { 
  width: 100%; 
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 16px; 
  padding: 1rem 1rem 1rem 3rem; 
  color: var(--text-primary); 
  font-size: 0.95rem;
  transition: all 0.3s;
}
.search-box input:focus { 
  border-color: var(--accent-primary); 
  box-shadow: 0 0 0 4px var(--accent-glow);
}

/* Price Range Premium */
.price-inputs { color: var(--text-primary); font-weight: 600; }
input[type="range"] {
  width: 100%;
  height: 6px;
  background: var(--bg-surface);
  border-radius: 10px;
  appearance: none;
  margin: 1.5rem 0;
}
input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  background: var(--accent-primary);
  border: 4px solid var(--text-primary);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 15px var(--accent-glow);
}

/* Options Dashboard style */
.filter-options { display: grid; grid-template-columns: 1fr; gap: 0.6rem; }
.opt-btn { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  background: var(--bg-primary); 
  border: 1px solid var(--border-color); 
  padding: 0.8rem 1.25rem; 
  border-radius: 14px; 
  font-size: 0.9rem; 
  color: var(--text-secondary); 
  cursor: pointer; 
  transition: all 0.2s; 
}
.opt-btn:hover { background: var(--border-color); color: var(--text-primary); }
.opt-btn.active { 
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: white; 
  border-color: transparent;
  font-weight: 700;
  box-shadow: 0 10px 20px -5px var(--accent-glow);
}

.custom-select { 
  width: 100%; 
  padding: 1rem; 
  border-radius: 16px; 
  background: var(--bg-primary); 
  border: 1px solid var(--border-color); 
  color: var(--text-primary); 
  cursor: pointer; 
  font-weight: 500;
}

/* Content Grid Area */
.content-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 3rem; 
  padding: 0 1rem;
}

.results-count { font-size: 1.1rem; color: var(--text-secondary); }
.results-count strong { color: var(--text-primary); }

.sort-box { display: flex; align-items: center; gap: 1.25rem; color: var(--text-muted); font-size: 0.9rem; font-weight: 600; }
.sort-box select { 
  background: var(--bg-surface); 
  border: 1px solid var(--border-color); 
  padding: 0.6rem 1rem; 
  border-radius: 12px; 
  color: var(--text-primary); 
  cursor: pointer;
}

/* Grid Premium Cards */
.v-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 2.5rem; }
.v-card { 
  background: var(--bg-surface); 
  border: 1px solid var(--border-color); 
  border-radius: 32px; 
  overflow: hidden; 
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.v-card:hover { 
  transform: translateY(-10px); 
  border-color: var(--accent-primary);
  box-shadow: var(--shadow-lg);
  background: var(--bg-surface);
}

.v-img-wrap { height: 240px; position: relative; overflow: hidden; }
.v-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1); }
.v-card:hover .v-img-wrap img { transform: scale(1.1); }

.v-badge-promo { 
  position: absolute; top: 1.5rem; left: 1.5rem; 
  background: linear-gradient(135deg, #f87171, var(--danger)); 
  color: white; padding: 0.4rem 1rem; border-radius: 12px; 
  font-size: 0.75rem; font-weight: 800; text-transform: uppercase;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.v-wish { 
  position: absolute; top: 1.5rem; right: 1.5rem; 
  background: var(--glass-bg); backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border); 
  width: 44px; height: 44px; border-radius: 14px; 
  display: flex; align-items: center; justify-content: center; 
  cursor: pointer; color: var(--text-primary); transition: all 0.2s;
}
.v-wish:hover { background: var(--danger); border-color: transparent; color: white; }

.v-body { padding: 2rem; }
.v-cat { font-size: 0.75rem; font-weight: 800; color: var(--accent-primary); text-transform: uppercase; letter-spacing: 0.1em; display: inline-block; padding: 0.3rem 0.8rem; background: var(--accent-glow); border-radius: 8px; margin-bottom: 1rem; }
.v-title { font-size: 1.5rem; font-weight: 800; margin-bottom: 1.25rem; color: var(--text-primary); }
.v-title span { color: var(--text-muted); font-size: 1.1rem; font-weight: 400; margin-left: 0.5rem; }

.v-specs { 
  display: flex; justify-content: space-between; 
  color: var(--text-secondary); font-size: 0.85rem; 
  margin-bottom: 2rem; padding: 1.25rem; 
  background: var(--bg-primary); border-radius: 16px; 
}
.v-specs span { display: flex; align-items: center; gap: 0.6rem; }
.v-specs svg { color: var(--accent-primary); }

.v-footer { display: flex; justify-content: space-between; align-items: center; }
.v-price strong { font-size: 1.75rem; font-weight: 900; color: var(--text-primary); }
.v-price span { font-size: 0.9rem; color: var(--text-muted); margin-left: 0.3rem; }

.btn-action { 
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border: none; padding: 0.8rem 1.75rem; border-radius: 16px; 
  color: white; font-weight: 700; font-size: 0.95rem; 
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.btn-action:hover { 
  transform: scale(1.05); 
  box-shadow: var(--shadow-glow);
}

.v-empty { 
  grid-column: 1 / -1; text-align: center; padding: 8rem 0; 
  color: var(--text-muted); background: var(--bg-surface); 
  border-radius: 40px; border: 2px dashed var(--border-color);
}
.v-empty svg { margin: 0 auto 2rem; opacity: 0.2; color: var(--accent-primary); }
.v-empty p { margin-bottom: 2.5rem; font-size: 1.25rem; font-weight: 600; }

@media (max-width: 1100px) {
  .catalog-layout { grid-template-columns: 1fr; }
  .catalog-sidebar { display: none; }
  .hero-title { font-size: 2.75rem; }
}

@keyframes pulse { 0% { opacity: 0.3; } 50% { opacity: 0.5; } 100% { opacity: 0.3; } }
.v-skeleton { height: 450px; background: var(--bg-surface); border-radius: 32px; animation: pulse 2s infinite; }
</style>
