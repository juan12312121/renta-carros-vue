<script setup lang="ts">
import {
  Fuel, Settings2, Users, ArrowRight, Heart
} from 'lucide-vue-next'
import { getImageUrl } from '../utils/imageUrl'

defineProps<{
  vehicle: any
  showPromo?: boolean
}>()
</script>

<template>
  <div class="v-card shadow-sm hover-up">
    <div class="v-img-wrap">
      <img :src="getImageUrl(vehicle.foto_principal)" :alt="vehicle.marca" />
      <div v-if="showPromo && vehicle.promocion" class="v-badge-promo">Oferta</div>
      <button class="v-wish"><Heart :size="18" /></button>
    </div>
    <div class="v-body">
      <span class="v-cat">{{ vehicle.categoria || 'Estándar' }}</span>
      <h3 class="v-title">{{ vehicle.marca }} {{ vehicle.modelo }} <span>{{ vehicle.ano }}</span></h3>
      <div class="v-specs">
        <span><Users :size="14" /> {{ vehicle.numero_asientos || 5 }}</span>
        <span><Fuel :size="14" /> {{ vehicle.tipo_combustible || 'Gasolina' }}</span>
        <span><Settings2 :size="14" /> {{ vehicle.transmision === 'manual' ? 'Man.' : 'Auto.' }}</span>
      </div>
      <div class="v-footer">
        <div class="v-price">
          <strong>${{ Math.round(vehicle.tarifa_diaria) }}</strong><span>/día</span>
        </div>
        <router-link :to="'/vehiculo/' + vehicle.id" class="btn-action">
          Reservar <ArrowRight :size="16" />
        </router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.v-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.v-card:hover {
  transform: translateY(-8px);
  border-color: var(--accent-primary);
  box-shadow: var(--shadow-lg);
}

.v-img-wrap { height: 220px; position: relative; overflow: hidden; }
.v-img-wrap img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
.v-card:hover .v-img-wrap img { transform: scale(1.08); }

.v-badge-promo {
  position: absolute; top: 1.25rem; left: 1.25rem;
  background: linear-gradient(135deg, #f87171, #ef4444);
  color: white; padding: 0.35rem 0.85rem; border-radius: 30px;
  font-size: 0.7rem; font-weight: 800; text-transform: uppercase;
}

.v-wish {
  position: absolute; top: 1.1rem; right: 1.1rem;
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(255,255,255,0.8); backdrop-filter: blur(8px);
  border: 1px solid var(--border-color); color: var(--text-primary);
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.v-wish:hover { background: white; color: #ef4444; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }

.v-body { padding: 1.75rem; }
.v-cat {
  font-size: 0.7rem; font-weight: 800; color: var(--accent-primary);
  text-transform: uppercase; letter-spacing: 0.05em;
  display: inline-block; padding: 0.25rem 0.7rem;
  background: var(--accent-glow); border-radius: 8px; margin-bottom: 0.75rem;
}
.v-title { font-size: 1.3rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--text-primary); }
.v-title span { color: var(--text-muted); font-weight: 500; font-size: 1rem; margin-left: 0.5rem; }

.v-specs {
  display: flex; gap: 1.25rem; margin-bottom: 1.5rem; padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}
.v-specs span { display: flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 0.85rem; }
.v-specs svg { color: var(--accent-primary); }

.v-footer { display: flex; justify-content: space-between; align-items: center; }
.v-price strong { font-size: 1.6rem; font-weight: 800; color: var(--text-primary); }
.v-price span { font-size: 0.85rem; color: var(--text-muted); }

.btn-action {
  display: flex; align-items: center; gap: 0.5rem;
  background: var(--accent-primary); color: white; text-decoration: none;
  padding: 0.7rem 1.25rem; border-radius: 12px;
  font-weight: 700; font-size: 0.85rem; border: none;
  transition: all 0.2s;
}
.btn-action:hover { filter: brightness(1.1); transform: translateY(-2px); }
</style>
