<script setup lang="ts">
defineProps<{
  show: boolean
  title?: string
  maxWidth?: string
}>()

defineEmits<{
  (e: 'close'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content glass-panel" :style="{ maxWidth: maxWidth || '560px' }">
        <header class="modal-header">
          <h2>{{ title || 'Modal' }}</h2>
          <button class="close-btn" @click="$emit('close')">&times;</button>
        </header>
        <div class="modal-body">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease;
}
.modal-content {
  width: 100%; max-height: 90vh; overflow-y: auto;
  padding: 2rem; border-radius: 20px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  animation: slideUp 0.3s ease;
}
.modal-header {
  display: flex; justify-content: space-between;
  align-items: center; margin-bottom: 1.5rem;
}
.modal-header h2 { font-size: 1.4rem; margin: 0; color: var(--text-primary); }
.close-btn {
  background: transparent; border: none; font-size: 1.8rem;
  color: var(--text-muted); cursor: pointer; transition: color 0.2s;
}
.close-btn:hover { color: var(--text-primary); }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
</style>
