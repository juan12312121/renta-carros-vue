<script setup lang="ts">
defineProps<{
  show: boolean
  message: string
  type?: 'success' | 'error' | 'info'
}>()
</script>

<template>
  <Transition name="notif-slide">
    <div v-if="show" :class="['toast-notification', `toast-${type || 'success'}`]">
      <span class="toast-icon">{{ type === 'error' ? '✕' : '✓' }}</span>
      <span class="toast-text">{{ message }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.toast-notification {
  position: fixed; top: 1.5rem; right: 1.5rem; z-index: 9999;
  display: flex; align-items: center; gap: 0.75rem;
  padding: 1rem 1.5rem; border-radius: 14px;
  font-weight: 600; font-size: 0.9rem;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  backdrop-filter: blur(10px);
}
.toast-success {
  background: rgba(34, 197, 94, 0.15);
  border: 1px solid rgba(34, 197, 94, 0.3);
  color: #22c55e;
}
.toast-error {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #ef4444;
}
.toast-info {
  background: rgba(99, 102, 241, 0.15);
  border: 1px solid rgba(99, 102, 241, 0.3);
  color: #6366f1;
}
.toast-icon {
  width: 24px; height: 24px; border-radius: 50%; font-size: 0.75rem;
  display: flex; align-items: center; justify-content: center;
  background: currentColor; color: white;
}
.toast-success .toast-icon { background: #22c55e; }
.toast-error .toast-icon { background: #ef4444; }
.toast-info .toast-icon { background: #6366f1; }

.notif-slide-enter-active { transition: all 0.3s ease; }
.notif-slide-leave-active { transition: all 0.3s ease; }
.notif-slide-enter-from { opacity: 0; transform: translateX(40px); }
.notif-slide-leave-to { opacity: 0; transform: translateX(40px); }
</style>
