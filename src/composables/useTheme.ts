import { ref, watchEffect } from 'vue'

// Global state created outside the composable so it's shared across all components
const isDark = ref(true)

// Read initial state from localStorage on first import
const savedTheme = localStorage.getItem('rentacarros-theme')
if (savedTheme) {
  isDark.value = savedTheme === 'dark'
} else {
  // Default to dark theme for premium aesthetic
  isDark.value = true
}

// Automatically syncs to DOM and Storage when isDark is changed
watchEffect(() => {
  const theme = isDark.value ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('rentacarros-theme', theme)
})

export function useTheme() {
  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  return {
    isDark,
    toggleTheme
  }
}
