<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'
import { Lock, Mail, AlertCircle, Shield, CarFront, KeyRound } from 'lucide-vue-next'

const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  if (!email.value || !password.value) { error.value = 'Completa todos los campos.'; return }
  loading.value = true; error.value = ''
  try {
    const res = await api.post('auth/login/', { email: email.value, password: password.value })
    const { access, refresh, usuario } = res.data
    localStorage.setItem('rentacarros-token', access)
    localStorage.setItem('rentacarros-refresh', refresh)
    localStorage.setItem('rentacarros-role', usuario.role)
    
    // Redirección por rol
    if (usuario.role === 'admin') {
      router.push('/admin/dashboard')
    } else {
      router.push('/')
    }
  } catch (e: any) {
    error.value = e.response?.data?.error || e.response?.data?.non_field_errors?.[0] || 'Credenciales incorrectas.'
  } finally { loading.value = false }
}
</script>

<template>
  <div class="login-page">

    <!-- Background blobs -->
    <div class="blob blob-1"></div>
    <div class="blob blob-2"></div>

    <!-- Card -->
    <div class="login-card">

      <!-- Logo -->
      <div class="card-brand">
        <div class="brand-logo">
          <CarFront :size="28" color="white" />
        </div>
        <span class="brand-name">RentaCarros</span>
      </div>

      <!-- Header -->
      <div class="card-header">
        <div class="shield-icon">
          <Shield :size="26" />
        </div>
        <h1>Bienvenido</h1>
        <p>Inicia sesión para comenzar tu viaje.</p>
      </div>

      <!-- Form -->
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label>Correo Electrónico</label>
          <div class="input-wrap">
            <Mail :size="17" class="inp-icon" />
            <input v-model="email" type="email" placeholder="admin@rentacarros.com" required autocomplete="username" />
          </div>
        </div>

        <div class="form-group">
          <label>Contraseña</label>
          <div class="input-wrap">
            <KeyRound :size="17" class="inp-icon" />
            <input v-model="password" type="password" placeholder="••••••••••" required autocomplete="current-password" />
          </div>
        </div>

        <transition name="slide-err">
          <div v-if="error" class="error-msg">
            <AlertCircle :size="15" />
            <span>{{ error }}</span>
          </div>
        </transition>

        <button type="submit" class="btn-login" :disabled="loading">
          <span v-if="!loading">Iniciar Sesión</span>
          <span v-else class="spinner"></span>
        </button>
      </form>

      <div class="card-footer-links">
        <p>¿No tienes cuenta? <router-link to="/registro">Regístrate gratis</router-link></p>
      </div>

      <p class="secure-note">
        <Lock :size="12" />
        Conexión protegida con cifrado JWT
      </p>
    </div>

  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  position: relative;
  overflow: hidden;
  padding: 1rem;
  color: var(--text-primary);
}

/* Decorative background blobs */
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.18;
  pointer-events: none;
}

.blob-1 {
  width: 500px; height: 500px;
  background: radial-gradient(circle, #4f46e5, #7c3aed);
  top: -150px; left: -150px;
}

.blob-2 {
  width: 400px; height: 400px;
  background: radial-gradient(circle, #6366f1, #2563eb);
  bottom: -100px; right: -100px;
}

/* Card */
.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 440px;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: 24px;
  padding: 2.75rem;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.card-footer-links {
  text-align: center;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.card-footer-links a {
  color: var(--accent-primary);
  text-decoration: none;
  font-weight: 700;
}

/* Brand row */
.card-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-logo {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 14px rgba(99,102,241,0.4);
  flex-shrink: 0;
}

.brand-name {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

/* Header */
.card-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.shield-icon {
  width: 60px; height: 60px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05));
  border: 1px solid rgba(99,102,241,0.25);
  display: flex; align-items: center; justify-content: center;
  color: #818cf8;
}

.card-header h1 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  letter-spacing: -0.02em;
}

.card-header p {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin: 0;
  line-height: 1.5;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.form-group label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.input-wrap { position: relative; }

.inp-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.input-wrap input {
  width: 100%;
  box-sizing: border-box;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  padding: 0.85rem 1rem 0.85rem 2.75rem;
  border-radius: 12px;
  outline: none;
  font-family: inherit;
  font-size: 0.95rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

[data-theme="light"] .input-wrap input {
  background: rgba(255,255,255,0.7);
}

.input-wrap input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
}

/* Error */
.error-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #ef4444;
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.2);
  border-radius: 10px;
  padding: 0.7rem 1rem;
  font-size: 0.83rem;
}

/* Button */
.btn-login {
  width: 100%;
  height: 50px;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: white;
  border: none;
  border-radius: 13px;
  font-size: 0.97rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 18px rgba(99,102,241,0.4);
  display: flex; align-items: center; justify-content: center;
  margin-top: 0.25rem;
}

.btn-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 28px rgba(99,102,241,0.5);
}

.btn-login:disabled { opacity: 0.65; cursor: not-allowed; }

.spinner {
  width: 20px; height: 20px;
  border: 3px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}

/* Secure note */
.secure-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.76rem;
  color: var(--text-muted);
  margin: 0;
}

/* Transitions */
.slide-err-enter-active, .slide-err-leave-active { transition: all 0.2s ease; }
.slide-err-enter-from, .slide-err-leave-to { opacity: 0; transform: translateY(-5px); }

@keyframes spin { to { transform: rotate(360deg); } }
</style>
