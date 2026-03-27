<script setup lang="ts">
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, CarFront } from 'lucide-vue-next'
</script>

<template>
  <footer class="client-footer">
    <div class="footer-container">
      <div class="footer-grid">
        <!-- Brand Info -->
        <div class="footer-brand">
          <div class="brand-logo">
            <CarFront :size="24" color="white" />
            <span>RentaCarros</span>
          </div>
          <p class="brand-desc">
            Elevando tu experiencia de viaje con la flota más premium y un servicio excepcional 24/7.
          </p>
          <div class="social-links">
            <a href="#" class="social-btn"><Facebook :size="18" /></a>
            <a href="#" class="social-btn"><Twitter :size="18" /></a>
            <a href="#" class="social-btn"><Instagram :size="18" /></a>
            <a href="#" class="social-btn"><Linkedin :size="18" /></a>
          </div>
        </div>

        <!-- Links Groups -->
        <div class="footer-links">
          <h4>Explorar</h4>
          <ul>
            <li><router-link to="/">Ver Catálogo</router-link></li>
            <li><router-link to="/ofertas">Ofertas Especiales</router-link></li>
            <li><router-link to="/perfil?tab=rentas">Mis Reservas</router-link></li>
            <li><router-link to="/registro">Crear Cuenta</router-link></li>
          </ul>
        </div>

        <div class="footer-links">
          <h4>Compañía</h4>
          <ul>
            <li><a href="#">Sobre Nosotros</a></li>
            <li><a href="#">Términos y Condiciones</a></li>
            <li><a href="#">Política de Privacidad</a></li>
            <li><a href="#">Blog de Viajes</a></li>
          </ul>
        </div>

        <!-- Contact Info -->
        <div class="footer-contact">
          <h4>Contacto</h4>
          <ul>
            <li>
              <MapPin :size="18" />
              <span>Av. de la Libertad 456, Ciudad Capital</span>
            </li>
            <li>
              <Phone :size="18" />
              <span>+1 (800) 123-4567</span>
            </li>
            <li>
              <Mail :size="18" />
              <span>soporte@rentacarros.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; 2026 RentaCarros. Todos los derechos reservados.</p>
        <div class="bottom-links">
          <span>Diseñado con pasión por la excelencia</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.client-footer {
  background: var(--bg-surface);
  border-top: 1px solid var(--border-color);
  padding: 5rem 0 2rem;
  margin-top: 5rem;
  color: var(--text-primary);
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.5fr;
  gap: 4rem;
  margin-bottom: 4rem;
}

.footer-brand .brand-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  color: var(--text-primary);
}

.brand-logo svg {
  background: var(--accent-primary);
  padding: 0.5rem;
  border-radius: 10px;
  width: 40px;
  height: 40px;
}

.brand-desc {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 2rem;
  font-size: 0.95rem;
}

.social-links {
  display: flex;
  gap: 0.75rem;
}

.social-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  border: 1px solid var(--border-color);
}

.social-btn:hover {
  background: var(--accent-primary);
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.footer-links h4, .footer-contact h4 {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 1.75rem;
  color: var(--text-primary);
}

.footer-links ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-links li a {
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.footer-links li a:hover {
  color: var(--accent-primary);
  padding-left: 0.25rem;
}

.footer-contact ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.footer-contact li {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.footer-contact li svg {
  color: var(--accent-primary);
  flex-shrink: 0;
}

.footer-bottom {
  padding-top: 2rem;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-muted);
  font-size: 0.85rem;
}

@media (max-width: 1100px) {
  .footer-grid { grid-template-columns: 1fr 1fr; gap: 3rem; }
}

@media (max-width: 600px) {
  .footer-grid { grid-template-columns: 1fr; gap: 2.5rem; }
  .footer-bottom { flex-direction: column; gap: 1rem; text-align: center; }
}
</style>
