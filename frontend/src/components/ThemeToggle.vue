<script setup>
import { computed, ref } from 'vue'
import { setTheme } from '../services/theme.js'

// Normalize an old saved Rose Gold theme after switching to the two-theme set.
const theme = ref(setTheme(document.documentElement.dataset.theme || 'orbital'))
const themeCycle = ['orbital', 'light']
const themeNames = { orbital: 'VIOLET POWER', light: 'LIGHT' }
const targetTheme = computed(() => themeCycle[(themeCycle.indexOf(theme.value) + 1) % themeCycle.length])
const targetName = computed(() => themeNames[targetTheme.value])

function toggleTheme() {
  theme.value = setTheme(targetTheme.value)
}
</script>

<template>
  <button
    class="theme-toggle"
    type="button"
    :aria-label="`Switch to ${targetName} theme`"
    :title="`Switch to ${targetName} theme`"
    @click="toggleTheme"
  >
    <svg v-if="targetTheme === 'light'" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
    <svg v-else viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.7 8.7 0 1 0 20.2 15.4Z" />
      <path d="M16.5 3v4m-2-2h4" />
    </svg>
    <span>{{ targetName }}</span>
  </button>
</template>

<style scoped>
.theme-toggle { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 34px; padding: 0 10px; border: 1px solid var(--line); color: var(--ink); background: var(--theme-toggle-bg, rgba(255,255,255,.025)); font: 8px var(--mono); letter-spacing: .1em; cursor: pointer; transition: border-color .2s ease, color .2s ease, background .2s ease, transform .2s ease; }
.theme-toggle:hover { border-color: var(--mint); color: var(--mint); transform: translateY(-1px); }
.theme-toggle svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.5; }
.theme-toggle:focus-visible { outline: 2px solid var(--mint); outline-offset: 3px; }
@media (max-width: 650px) { .theme-toggle { min-height: 38px; padding-inline: 9px; } }
</style>
