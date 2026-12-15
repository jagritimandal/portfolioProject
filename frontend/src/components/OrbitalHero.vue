<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as THREE from 'three'

const canvas = ref(null)
const webglReady = ref(false)
let renderer
let scene
let camera
let orbit
let frameId
let resizeObserver
let pointerHandler
let scrollHandler
let reducedMotion = false
let targetX = 0
let targetY = 0
let scrollOffset = 0

function createOrbit() {
  const group = new THREE.Group()

  const coreGeometry = new THREE.IcosahedronGeometry(1.03, 2)
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x9fe9dd,
    wireframe: true,
    transparent: true,
    opacity: 0.7,
  })
  const core = new THREE.Mesh(coreGeometry, coreMaterial)
  group.add(core)

  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.64, 1),
    new THREE.MeshBasicMaterial({
      color: 0xc6a7ff,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    }),
  )
  inner.rotation.set(0.4, 0.25, 0.2)
  group.add(inner)

  const orbitMaterial = new THREE.MeshBasicMaterial({
    color: 0xffc98b,
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  })
  const ringOne = new THREE.Mesh(new THREE.TorusGeometry(1.47, 0.007, 8, 160), orbitMaterial)
  ringOne.rotation.set(1.08, 0.1, -0.28)
  group.add(ringOne)

  const ringTwo = new THREE.Mesh(
    new THREE.TorusGeometry(1.68, 0.006, 8, 160),
    orbitMaterial.clone(),
  )
  ringTwo.rotation.set(0.45, 1.05, 0.2)
  group.add(ringTwo)

  const particlePositions = []
  for (let index = 0; index < 180; index += 1) {
    particlePositions.push(
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 3,
    )
  }

  const particleGeometry = new THREE.BufferGeometry()
  particleGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(particlePositions, 3),
  )
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0xddd5ff,
      size: 0.018,
      transparent: true,
      opacity: 0.7,
    }),
  )
  group.add(particles)

  return group
}

function resizeScene() {
  if (!renderer || !camera || !canvas.value) return

  const { width, height } = canvas.value.getBoundingClientRect()
  if (!width || !height) return

  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.position.z = width < 560 ? 6.3 : 5.2
  camera.updateProjectionMatrix()
}

function animate() {
  if (!renderer || !scene || !camera || !orbit) return

  if (!reducedMotion) {
    orbit.rotation.x += (targetX + scrollOffset * 0.12 - orbit.rotation.x) * 0.025
    orbit.rotation.y += (targetY + scrollOffset * 0.2 - orbit.rotation.y) * 0.025
    orbit.rotation.z += 0.0015
  }

  renderer.render(scene, camera)
  frameId = window.requestAnimationFrame(animate)
}

onMounted(() => {
  const context = canvas.value?.getContext('webgl2') || canvas.value?.getContext('webgl')
  if (!context || !canvas.value) return

  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  renderer = new THREE.WebGLRenderer({
    canvas: canvas.value,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  webglReady.value = true
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  orbit = createOrbit()
  scene.add(orbit)

  resizeObserver = new ResizeObserver(resizeScene)
  resizeObserver.observe(canvas.value)
  resizeScene()

  pointerHandler = (event) => {
    const bounds = canvas.value.getBoundingClientRect()
    targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.5
    targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.35
  }
  canvas.value.addEventListener('pointermove', pointerHandler)

  scrollHandler = () => {
    const bounds = canvas.value.getBoundingClientRect()
    const progress = Math.max(-1, Math.min(1, (window.innerHeight * 0.5 - bounds.top) / window.innerHeight))
    scrollOffset = progress
  }
  window.addEventListener('scroll', scrollHandler, { passive: true })

  animate()
})

onBeforeUnmount(() => {
  if (frameId) window.cancelAnimationFrame(frameId)
  if (canvas.value && pointerHandler) canvas.value.removeEventListener('pointermove', pointerHandler)
  if (scrollHandler) window.removeEventListener('scroll', scrollHandler)
  resizeObserver?.disconnect()

  if (scene) {
    scene.traverse((object) => {
      object.geometry?.dispose()
      if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
      else object.material?.dispose()
    })
  }
  renderer?.dispose()
})
</script>

<template>
  <div class="orbital-scene" aria-hidden="true">
    <div class="orbital-scene__halo orbital-scene__halo--one"></div>
    <div class="orbital-scene__halo orbital-scene__halo--two"></div>
    <canvas ref="canvas" class="orbital-scene__canvas"></canvas>
    <div v-if="!webglReady" class="orbital-scene__fallback">
      <span></span>
      <span></span>
    </div>
  </div>
</template>
