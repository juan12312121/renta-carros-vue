<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../../api/axios";
import {
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  CarFront,
  CheckCircle,
} from "lucide-vue-next";

const router = useRouter();
const loading = ref(false);
const error = ref("");
const success = ref(false);

const form = ref({
  username: "",
  email: "",
  nombre: "",
  apellido: "",
  telefono: "",
  password: "",
  password2: "",
});

async function handleRegister() {
  if (form.value.password !== form.value.password2) {
    error.value = "Las contraseñas no coinciden.";
    return;
  }

  loading.value = true;
  error.value = "";
  try {
    const res = await api.post("auth/registro/cliente/", form.value);
    const { access, refresh, usuario } = res.data;

    // Auto-login after registration
    localStorage.setItem("rentacarros-token", access);
    localStorage.setItem("rentacarros-refresh", refresh);
    localStorage.setItem("rentacarros-role", usuario.role);

    success.value = true;
    setTimeout(() => {
      router.push("/");
    }, 2000);
  } catch (e: any) {
    const errData = e.response?.data;
    if (typeof errData === "object") {
      error.value = Object.values(errData)[0] as string;
    } else {
      error.value = "Error al crear la cuenta. Intenta con otros datos.";
    }
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="register-page">
    <div class="blob blob-1"></div>
    <div class="blob blob-2"></div>

    <div v-if="success" class="success-screen">
      <div class="success-card glass-panel">
        <CheckCircle :size="64" color="#10b981" />
        <h1>¡Bienvenido a RentaCarros!</h1>
        <p>Tu cuenta ha sido creada con éxito. Redirigiendo...</p>
      </div>
    </div>

    <div v-else class="register-card glass-panel">
      <div class="card-brand">
        <div class="brand-logo">
          <CarFront :size="24" color="white" />
        </div>
        <span class="brand-name">RentaCarros</span>
      </div>

      <div class="card-header">
        <h1>Crea tu cuenta</h1>
        <p>Únete a nuestra comunidad y comienza a viajar hoy mismo.</p>
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="form-row">
          <div class="form-group">
            <label>Nombre</label>
            <div class="input-wrap">
              <User :size="16" class="icon" />
              <input
                v-model="form.nombre"
                type="text"
                placeholder="Ej: Juan"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label>Apellido</label>
            <div class="input-wrap">
              <User :size="16" class="icon" />
              <input
                v-model="form.apellido"
                type="text"
                placeholder="Ej: Pérez"
                required
              />
            </div>
          </div>
        </div>

        <div class="form-group">
          <label>Nombre de Usuario</label>
          <div class="input-wrap">
            <User :size="16" class="icon" />
            <input
              v-model="form.username"
              type="text"
              placeholder="juanperez123"
              required
              autocomplete="username"
            />
          </div>
        </div>

        <div class="form-group">
          <label>Correo Electrónico</label>
          <div class="input-wrap">
            <Mail :size="16" class="icon" />
            <input
              v-model="form.email"
              type="email"
              placeholder="juan@ejemplo.com"
              required
              autocomplete="email"
            />
          </div>
        </div>

        <div class="form-group">
          <label>Teléfono</label>
          <div class="input-wrap">
            <Phone :size="16" class="icon" />
            <input
              v-model="form.telefono"
              type="tel"
              placeholder="+1 234 567 890"
              required
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Contraseña</label>
            <div class="input-wrap">
              <Lock :size="16" class="icon" />
              <input
                v-model="form.password"
                type="password"
                placeholder="••••••••"
                required
                autocomplete="new-password"
              />
            </div>
          </div>
          <div class="form-group">
            <label>Confirmar</label>
            <div class="input-wrap">
              <Lock :size="16" class="icon" />
              <input
                v-model="form.password2"
                type="password"
                placeholder="••••••••"
                required
                autocomplete="new-password"
              />
            </div>
          </div>
        </div>

        <div v-if="error" class="error-msg">{{ error }}</div>

        <button type="submit" class="btn-register" :disabled="loading">
          <span v-if="!loading">Crear Cuenta <ArrowRight :size="18" /></span>
          <span v-else class="spinner"></span>
        </button>
      </form>

      <div class="card-footer">
        <p>
          ¿Ya tienes cuenta?
          <router-link to="/login">Inicia Sesión</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  position: relative;
  overflow: hidden;
  padding: 2rem;
  color: var(--text-primary);
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.1;
  pointer-events: none;
}
.blob-1 {
  width: 500px;
  height: 500px;
  background: #4f46e5;
  top: -100px;
  left: -100px;
}
.blob-2 {
  width: 400px;
  height: 400px;
  background: #6366f1;
  bottom: -50px;
  right: -50px;
}

.register-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 500px;
  padding: 2.5rem;
  border-radius: 30px;
  border: 1px solid var(--border-color);
  background: var(--bg-surface);
  box-shadow: var(--shadow-lg);
}

.card-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 2rem;
}
.brand-logo {
  width: 40px;
  height: 40px;
  background: var(--accent-primary);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.brand-name {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-primary);
}

.card-header h1 {
  font-size: 1.75rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}
.card-header p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 2rem;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.form-group label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.input-wrap {
  position: relative;
}
.input-wrap .icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}
input {
  width: 100%;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 0.75rem 1rem 0.75rem 2.75rem;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
}
input:focus {
  border-color: var(--accent-primary);
}

.btn-register {
  width: 100%;
  background: var(--accent-primary);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  transition: all 0.2s;
  margin-top: 0.5rem;
}
.btn-register:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
}
.btn-register:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-msg {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  padding: 0.75rem;
  border-radius: 10px;
  font-size: 0.8rem;
}

.card-footer {
  text-align: center;
  margin-top: 1.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}
.card-footer a {
  color: var(--accent-primary);
  text-decoration: none;
  font-weight: 700;
}

.success-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--bg-primary);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}
.success-card {
  text-align: center;
  padding: 3rem;
  max-width: 400px;
  background: var(--bg-surface);
  border-radius: 30px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-lg);
}
.success-card h1 {
  margin-top: 1.5rem;
  color: var(--text-primary);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
