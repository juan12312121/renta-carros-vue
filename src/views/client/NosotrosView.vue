<script setup lang="ts">
import ClientNavbar from '../../components/ClientNavbar.vue'
import ClientFooter from '../../components/ClientFooter.vue'
import { 
  Users, Target, Award, Heart, 
  MapPin, ShieldCheck, Zap 
} from 'lucide-vue-next'
</script>

<template>
  <div class="client-layout">
    <ClientNavbar />
    
    <main class="about-page">
      <!-- Hero Section -->
      <section class="about-hero">
        <div class="hero-content">
          <span class="badge">Nuestra Historia</span>
          <h1>Mucho más que una <span>agencia de renta</span></h1>
          <p>Desde 2010, redefiniendo la movilidad con pasión, tecnología y un compromiso inquebrantable con la excelencia.</p>
        </div>
        <div class="hero-stats glass-panel">
          <div class="stat">
            <span class="number">13+</span>
            <span class="label">Años de Exp.</span>
          </div>
          <div class="stat">
            <span class="number">50k+</span>
            <span class="label">Viajes Felices</span>
          </div>
          <div class="stat">
            <span class="number">100%</span>
            <span class="label">Seguridad</span>
          </div>
        </div>
      </section>

      <!-- Mission & Vision -->
      <section class="mission-vision">
        <div class="grid-container">
          <div class="card glass-panel-hover">
            <div class="icon-wrap"><Target :size="32" /></div>
            <h3>Nuestra Misión</h3>
            <p>Proporcionar soluciones de movilidad personalizadas que superen las expectativas de nuestros clientes, combinando una flota de lujo con un servicio humano excepcional.</p>
          </div>
          <div class="card glass-panel-hover highlight">
            <div class="icon-wrap"><Award :size="32" /></div>
            <h3>Nuestra Visión</h3>
            <p>Ser el referente líder en renta de vehículos a nivel regional, reconocidos por nuestra innovación tecnológica y por ser el aliado número uno de cada viajero.</p>
          </div>
        </div>
      </section>

      <!-- Why Us -->
      <section class="why-us">
        <div class="section-header">
          <h2>¿Por qué elegir <span>Rent-A-Car</span>?</h2>
          <p>La diferencia está en los detalles y en cómo cuidamos de ti en cada kilómetro.</p>
        </div>
        
        <div class="benefits-grid">
          <div class="benefit-item">
            <ShieldCheck class="icon" />
            <div class="text">
              <h4>Seguridad Garantizada</h4>
              <p>Mantenimiento riguroso en cada vehículo antes de cada entrega.</p>
            </div>
          </div>
          <div class="benefit-item">
            <Zap class="icon" />
            <div class="text">
              <h4>Proceso Instantáneo</h4>
              <p>Reserva en segundos desde nuestra plataforma optimizada.</p>
            </div>
          </div>
          <div class="benefit-item">
            <Heart class="icon" />
            <div class="text">
              <h4>Soporte 24/7</h4>
              <p>Estamos contigo en todo momento, pase lo que pase.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Team Section -->
      <section class="team-section">
        <div class="section-header">
          <h2>El equipo <span>detrás</span> del volante</h2>
          <p>Expertos apasionados trabajando para que tu viaje sea perfecto.</p>
        </div>
        
        <div class="team-grid">
          <div v-for="i in 3" :key="i" class="team-card glass-panel">
            <div class="team-img-placeholder">
              <Users :size="48" />
            </div>
            <div class="team-info">
              <h4>{{ i === 1 ? 'Juan Pérez' : i === 2 ? 'Ana García' : 'Carlos Ruiz' }}</h4>
              <span>{{ i === 1 ? 'Fundador & CEO' : i === 2 ? 'Directora de Op.' : 'Jefe de Logística' }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Contact CTA -->
      <section class="contact-cta">
        <div class="cta-card glass-panel animate-pulse">
          <h2>¿Listo para empezar tu viaje?</h2>
          <p>Explora nuestra flota exclusiva y encuentra el auto perfecto para tu próxima aventura.</p>
          <router-link to="/" class="btn-primary-lg">Explorar Vehículos</router-link>
        </div>
      </section>
    </main>

    <ClientFooter />
  </div>
</template>

<style scoped>
.about-page { padding-top: 100px; color: var(--text-primary); }

/* Hero */
.about-hero {
  text-align: center;
  padding: 5rem 2rem;
  background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.05), transparent);
  position: relative;
}
.hero-content h1 { font-size: 3.5rem; font-weight: 800; margin: 1.5rem 0; letter-spacing: -0.04em; }
.hero-content h1 span { color: var(--accent-primary); }
.hero-content p { font-size: 1.25rem; color: var(--text-secondary); max-width: 700px; margin: 0 auto; }

.hero-stats {
  max-width: 800px;
  margin: 3rem auto 0;
  display: flex;
  justify-content: space-around;
  padding: 2rem;
  border-radius: 30px;
}
.stat { display: flex; flex-direction: column; gap: 0.5rem; }
.stat .number { font-size: 2.5rem; font-weight: 800; color: var(--accent-primary); }
.stat .label { font-size: 0.9rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }

/* Mission Vision */
.mission-vision { padding: 5rem 2rem; }
.grid-container {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}
.card { padding: 3rem; border-radius: 32px; transition: all 0.3s; }
.card.highlight { background: var(--accent-primary); color: white; border: none; }
.card.highlight h3, .card.highlight p { color: white; }
.icon-wrap { margin-bottom: 1.5rem; color: var(--accent-primary); }
.highlight .icon-wrap { color: white; }
.card h3 { font-size: 1.75rem; margin-bottom: 1rem; }
.card p { line-height: 1.6; color: var(--text-secondary); }

/* Why Us */
.why-us { padding: 5rem 2rem; background: var(--bg-secondary); }
.section-header { text-align: center; margin-bottom: 4rem; }
.section-header h2 { font-size: 2.5rem; margin-bottom: 1rem; }
.section-header h2 span { color: var(--accent-primary); }
.benefits-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
}
.benefit-item { display: flex; gap: 1.5rem; }
.benefit-item .icon { color: var(--accent-primary); flex-shrink: 0; width: 32px; height: 32px; }
.benefit-item h4 { font-size: 1.25rem; margin-bottom: 0.5rem; }
.benefit-item p { color: var(--text-secondary); font-size: 0.95rem; }

/* Team */
.team-section { padding: 5rem 2rem; }
.team-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
}
.team-card { padding: 2rem; border-radius: 24px; text-align: center; transition: transform 0.3s; }
.team-card:hover { transform: translateY(-10px); }
.team-img-placeholder {
  width: 120px;
  height: 120px;
  background: var(--bg-secondary);
  border-radius: 50%;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  border: 4px solid var(--accent-primary);
}
.team-info h4 { font-size: 1.25rem; margin-bottom: 0.25rem; }
.team-info span { color: var(--accent-primary); font-weight: 600; font-size: 0.9rem; }

/* CTA */
.contact-cta { padding: 5rem 2rem 8rem; }
.cta-card {
  max-width: 1000px;
  margin: 0 auto;
  padding: 4rem;
  border-radius: 40px;
  text-align: center;
  background: linear-gradient(135deg, var(--bg-surface), rgba(99, 102, 241, 0.05));
}
.cta-card h2 { font-size: 2.5rem; margin-bottom: 1rem; }
.cta-card p { margin-bottom: 2.5rem; font-size: 1.15rem; color: var(--text-secondary); }
.btn-primary-lg { display: inline-block; text-decoration: none; background: var(--accent-primary); color: white; padding: 1.25rem 3rem; border-radius: 20px; font-weight: 800; transition: all 0.3s; }
.btn-primary-lg:hover { transform: scale(1.05); box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4); }

@media (max-width: 900px) {
  .grid-container, .benefits-grid, .team-grid { grid-template-columns: 1fr; }
  .hero-content h1 { font-size: 2.5rem; }
  .stat .number { font-size: 2rem; }
}
</style>
