<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const ring = ref(null)
const point = ref(null)
let enabled = false
let finePointerQuery

function handleMove(event) {
  if (!enabled || event.pointerType !== 'mouse') return
  const position = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
  ring.value?.style.setProperty('--cursor-position', position)
  point.value?.style.setProperty('--cursor-position', position)
  ring.value?.classList.add('is-visible')
  point.value?.classList.add('is-visible')
}

function handlePointerOver(event) {
  if (!enabled || event.pointerType !== 'mouse') return
  const target = event.target instanceof Element ? event.target : null
  const interactive = target?.closest('a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])')
  ring.value?.classList.toggle('is-interactive', Boolean(interactive))
}

function handlePointerOut(event) {
  if (event.relatedTarget) return
  ring.value?.classList.remove('is-visible', 'is-interactive')
  point.value?.classList.remove('is-visible')
}

function handlePointerDown(event) {
  if (!enabled || event.pointerType !== 'mouse') return
  ring.value?.classList.add('is-pressed')
}

function handlePointerUp() {
  ring.value?.classList.remove('is-pressed')
}

onMounted(() => {
  finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
  if (!finePointerQuery.matches) return

  enabled = true
  document.documentElement.classList.add('has-custom-cursor')
  window.addEventListener('pointermove', handleMove, { passive: true })
  window.addEventListener('pointerover', handlePointerOver, { passive: true })
  window.addEventListener('pointerout', handlePointerOut, { passive: true })
  window.addEventListener('pointerdown', handlePointerDown, { passive: true })
  window.addEventListener('pointerup', handlePointerUp, { passive: true })
})

onBeforeUnmount(() => {
  if (!enabled) return
  document.documentElement.classList.remove('has-custom-cursor')
  window.removeEventListener('pointermove', handleMove)
  window.removeEventListener('pointerover', handlePointerOver)
  window.removeEventListener('pointerout', handlePointerOut)
  window.removeEventListener('pointerdown', handlePointerDown)
  window.removeEventListener('pointerup', handlePointerUp)
})
</script>

<template>
  <div ref="ring" class="custom-cursor-ring" aria-hidden="true"><span></span></div>
  <div ref="point" class="custom-cursor-point" aria-hidden="true"></div>
</template>

<style>
.custom-cursor-ring,
.custom-cursor-point {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10000;
  pointer-events: none;
  opacity: 0;
  will-change: transform;
}

.custom-cursor-ring {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 1px solid rgba(159, 233, 221, .82);
  border-radius: 50%;
  background: rgba(159, 233, 221, .025);
  box-shadow: 0 0 22px rgba(159, 233, 221, .12), inset 0 0 10px rgba(159, 233, 221, .06);
  transform: var(--cursor-position, translate3d(-100px, -100px, 0)) translate(-50%, -50%);
  transition: width .22s ease, height .22s ease, background .22s ease, border-color .22s ease, opacity .16s ease, transform .12s ease-out;
}

.custom-cursor-ring > span {
  width: 5px;
  height: 5px;
  border: 1px solid #c6a7ff;
  border-radius: 50%;
}

.custom-cursor-ring::before,
.custom-cursor-ring::after {
  position: absolute;
  inset: -5px;
  border: 1px solid rgba(198, 167, 255, .25);
  border-radius: 50%;
  content: '';
}

.custom-cursor-ring::after { inset: 5px; border-color: rgba(159, 233, 221, .18); }
.custom-cursor-point { width: 4px; height: 4px; border-radius: 50%; background: #eff1f7; transform: var(--cursor-position, translate3d(-100px, -100px, 0)) translate(-50%, -50%); transition: opacity .1s ease; }
.custom-cursor-ring.is-visible, .custom-cursor-point.is-visible { opacity: 1; }
.custom-cursor-ring.is-interactive { width: 48px; height: 48px; border-color: #c6a7ff; background: rgba(198, 167, 255, .08); }
.custom-cursor-ring.is-pressed { width: 27px; height: 27px; }

html.has-custom-cursor,
html.has-custom-cursor * { cursor: none !important; }

@media (prefers-reduced-motion: reduce) {
  .custom-cursor-ring { transition: opacity .01ms linear; }
}
</style>
