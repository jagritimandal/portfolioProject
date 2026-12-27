<script setup>
import { computed, onMounted, ref } from 'vue'
import ThemeToggle from './ThemeToggle.vue'

const user = ref(null)
const projects = ref([])
const savedProjectIds = ref(readSavedProjects())
const searchTerm = ref('')
const visitorIntent = ref(readVisitorIntent())
const loading = ref(true)
const errorMessage = ref('')

const visitorJourneys = {
  hiring: {
    label: 'Hiring team',
    description: 'Review experience, technical skills, and the resume, then get in touch about a role.',
    links: [
      { eyebrow: '01 / EXPERIENCE', label: 'View experience', href: '/#experience' },
      { eyebrow: '02 / QUALIFICATIONS', label: 'Explore skills', href: '/#skills' },
      { eyebrow: '03 / CONNECT', label: 'Discuss a role', href: '/#contact' },
    ],
  },
  client: {
    label: 'Potential client',
    description: 'See what I can build, review relevant work, and start a project conversation.',
    links: [
      { eyebrow: '01 / SERVICES', label: 'Explore services', href: '/#services' },
      { eyebrow: '02 / WORK', label: 'Browse projects', href: '/#projects' },
      { eyebrow: '03 / START A PROJECT', label: 'Request a meeting', href: '/#contact' },
    ],
  },
  exploring: {
    label: 'Just exploring',
    description: 'Browse projects and skills, save anything you want to revisit, or say hello.',
    links: [
      { eyebrow: '01 / EXPLORE', label: 'Browse projects', href: '/#projects' },
      { eyebrow: '02 / TOOLKIT', label: 'See my skills', href: '/#skills' },
      { eyebrow: '03 / CONNECT', label: 'Send a message', href: '/#contact' },
    ],
  },
}
const currentJourney = computed(() => visitorJourneys[visitorIntent.value] || visitorJourneys.exploring)

const savedProjects = computed(() => projects.value.filter((project) => savedProjectIds.value.includes(String(project.id))))
const filteredProjects = computed(() => {
  const query = searchTerm.value.trim().toLowerCase()
  if (!query) return projects.value
  return projects.value.filter((project) => `${project.title} ${project.description} ${(project.technologies || []).join(' ')}`.toLowerCase().includes(query))
})

function readSavedProjects() {
  try {
    const value = JSON.parse(localStorage.getItem('portfolio:visitor-saved-projects') || '[]')
    return Array.isArray(value) ? value.map(String) : []
  } catch {
    return []
  }
}

function readVisitorIntent() {
  try {
    const saved = localStorage.getItem('portfolio:visitor-intent')
    return saved && ['hiring', 'client', 'exploring'].includes(saved) ? saved : 'exploring'
  } catch {
    return 'exploring'
  }
}

function setVisitorIntent(intent) {
  visitorIntent.value = intent
  try { localStorage.setItem('portfolio:visitor-intent', intent) } catch {}
}

function persistSavedProjects() {
  try { localStorage.setItem('portfolio:visitor-saved-projects', JSON.stringify(savedProjectIds.value)) } catch {}
}

function toggleSavedProject(project) {
  const id = String(project.id)
  savedProjectIds.value = savedProjectIds.value.includes(id)
    ? savedProjectIds.value.filter((savedId) => savedId !== id)
    : [...savedProjectIds.value, id]
  persistSavedProjects()
}

function projectIsSaved(project) {
  return savedProjectIds.value.includes(String(project.id))
}

function reloadDashboard() {
  window.location.reload()
}

async function request(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'Could not load your visitor dashboard.')
  return body
}

async function signOut() {
  try { await request('/api/auth/logout', { method: 'POST' }) } catch {}
  window.location.replace('/signin')
}

onMounted(async () => {
  try {
    const session = await request('/api/auth/session')
    if (session.user?.role !== 'visitor') {
      window.location.replace(session.user?.role ? '/admin' : '/signin')
      return
    }
    user.value = session.user
    projects.value = await request('/api/projects')
  } catch (error) {
    if (error.message === 'Authentication required.') {
      window.location.replace('/signin')
      return
    }
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="visitor-dashboard">
    <header class="visitor-dashboard__header">
      <a class="visitor-dashboard__brand" href="/"><span>JM</span> JAGRITI MANDAL</a>
      <div class="visitor-dashboard__header-actions"><ThemeToggle /><button class="visitor-dashboard__signout" type="button" @click="signOut">Sign out</button></div>
    </header>

    <div v-if="loading" class="visitor-dashboard__state" role="status">Loading your dashboard…</div>
    <div v-else-if="errorMessage" class="visitor-dashboard__state visitor-dashboard__state--error" role="alert">
      <p>{{ errorMessage }}</p><button type="button" @click="reloadDashboard">Try again</button>
    </div>
    <template v-else-if="user">
      <section class="visitor-dashboard__welcome">
        <div>
          <p class="visitor-dashboard__eyebrow">YOUR PORTFOLIO SPACE</p>
          <h1>Welcome<span>.</span></h1>
          <p class="visitor-dashboard__intro">Signed in as <strong>{{ user.email }}</strong>. {{ currentJourney.description }}</p>
        </div>
        <div class="visitor-dashboard__welcome-art" aria-hidden="true"><span>JM</span><i></i><i></i></div>
      </section>

      <section class="visitor-dashboard__intent" aria-labelledby="visitor-intent-title">
        <div><p class="visitor-dashboard__eyebrow">MAKE THIS SPACE RELEVANT</p><h2 id="visitor-intent-title">What brings you here?</h2></div>
        <div class="visitor-dashboard__intent-options" role="group" aria-label="Choose what brings you to the portfolio">
          <button v-for="(journey, key) in visitorJourneys" :key="key" type="button" :class="{ 'is-active': visitorIntent === key }" :aria-pressed="visitorIntent === key" @click="setVisitorIntent(key)">{{ journey.label }}</button>
        </div>
      </section>

      <section class="visitor-dashboard__quick-links" aria-label="Recommended links">
        <a v-for="link in currentJourney.links" :key="link.eyebrow" :href="link.href"><span>{{ link.eyebrow }}</span><strong>{{ link.label }} <b>↗</b></strong></a>
      </section>

      <section class="visitor-dashboard__saved">
        <div class="visitor-dashboard__section-heading"><div><p class="visitor-dashboard__eyebrow">YOUR SHORTLIST</p><h2>Saved projects <span>{{ savedProjects.length.toString().padStart(2, '0') }}</span></h2></div><a href="/#projects">View portfolio ↗</a></div>
        <div v-if="savedProjects.length" class="visitor-dashboard__project-grid">
          <article v-for="project in savedProjects" :key="project.id" class="visitor-project-card">
            <div v-if="project.imageUrl" class="visitor-project-card__image"><img :src="project.imageUrl" :alt="`${project.title} project preview`" loading="lazy" /></div>
            <div class="visitor-project-card__body"><p class="visitor-dashboard__eyebrow">SAVED PROJECT</p><h3>{{ project.title }}</h3><p>{{ project.description }}</p><div class="visitor-project-card__tags"><span v-for="technology in (project.technologies || []).slice(0, 4)" :key="technology">{{ technology }}</span></div><button type="button" @click="toggleSavedProject(project)">Remove from saved</button></div>
          </article>
        </div>
        <div v-else class="visitor-dashboard__empty"><span>♡</span><p>You haven’t saved a project yet. Browse the work below and save anything you’d like to come back to.</p></div>
      </section>

      <section class="visitor-dashboard__browse">
        <div class="visitor-dashboard__section-heading"><div><p class="visitor-dashboard__eyebrow">PROJECT LIBRARY</p><h2>Find something relevant</h2></div><label class="visitor-dashboard__search"><span class="sr-only">Search projects</span><input v-model="searchTerm" type="search" placeholder="Search projects or technologies" /></label></div>
        <div v-if="filteredProjects.length" class="visitor-dashboard__project-grid">
          <article v-for="project in filteredProjects" :key="project.id" class="visitor-project-card">
            <div v-if="project.imageUrl" class="visitor-project-card__image"><img :src="project.imageUrl" :alt="`${project.title} project preview`" loading="lazy" /></div>
            <div class="visitor-project-card__body"><p class="visitor-dashboard__eyebrow">{{ (project.technologies || []).slice(0, 2).join(' / ') || 'PROJECT' }}</p><h3>{{ project.title }}</h3><p>{{ project.description }}</p><div class="visitor-project-card__tags"><span v-for="technology in (project.technologies || []).slice(0, 4)" :key="technology">{{ technology }}</span></div><div class="visitor-project-card__actions"><a v-if="project.liveUrl" :href="project.liveUrl" target="_blank" rel="noreferrer">Live project ↗</a><a v-if="project.repositoryUrl" :href="project.repositoryUrl" target="_blank" rel="noreferrer">Repository ↗</a><button type="button" :aria-pressed="projectIsSaved(project)" @click="toggleSavedProject(project)">{{ projectIsSaved(project) ? '♥ Saved' : '♡ Save project' }}</button></div></div>
          </article>
        </div>
        <p v-else class="visitor-dashboard__empty">No projects match that search.</p>
      </section>
      <footer class="visitor-dashboard__footer"><span>JAGRITI MANDAL / FULL STACK & AI/ML DEVELOPER</span><a href="/">Return to portfolio ↑</a></footer>
    </template>
  </main>
</template>

<style scoped>
.visitor-dashboard { min-height: 100vh; padding: 0 max(24px, calc((100vw - 1120px) / 2)) 48px; color: var(--ink); background: var(--background); }
.visitor-dashboard__header { display: flex; min-height: 76px; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--line); }
.visitor-dashboard__brand, .visitor-dashboard__header-actions { display: flex; align-items: center; gap: 12px; }
.visitor-dashboard__brand { color: var(--ink); font-size: 10px; font-weight: 800; letter-spacing: .13em; }
.visitor-dashboard__brand span { display: grid; width: 32px; height: 32px; place-items: center; border: 1px solid var(--line); color: var(--mint); font: 10px var(--mono); }
.visitor-dashboard__signout { min-height: 36px; padding: 0 13px; border: 1px solid var(--line); color: var(--ink); background: transparent; cursor: pointer; }
.visitor-dashboard__welcome { position: relative; display: flex; min-height: 260px; align-items: center; justify-content: space-between; overflow: hidden; padding: 40px 48px; margin: 34px 0 20px; border: 1px solid var(--line); background: radial-gradient(ellipse at 78% 50%, rgba(255,114,182,.12), transparent 34%), linear-gradient(120deg, rgba(255,255,255,.045), rgba(255,255,255,.012)); }
.visitor-dashboard__eyebrow { margin: 0 0 12px; color: var(--mint); font: 9px var(--mono); letter-spacing: .12em; }
.visitor-dashboard__welcome h1 { margin: 0; font-size: clamp(46px, 7vw, 74px); letter-spacing: -.07em; line-height: 1; }
.visitor-dashboard__welcome h1 span { color: var(--mint); }
.visitor-dashboard__intro { max-width: 500px; margin: 16px 0 0; color: var(--muted); font-size: 14px; line-height: 1.8; }
.visitor-dashboard__intro strong { color: var(--ink); }
.visitor-dashboard__welcome-art { position: relative; display: grid; width: 150px; height: 150px; flex: 0 0 auto; place-items: center; border: 1px solid rgba(255,114,182,.3); border-radius: 50%; color: var(--mint); font: 12px var(--mono); }
.visitor-dashboard__welcome-art::before, .visitor-dashboard__welcome-art i { position: absolute; inset: 13px; border: 1px solid rgba(255,114,182,.22); border-radius: 50%; content: ''; }
.visitor-dashboard__welcome-art i:first-of-type { inset: 27px; transform: rotateX(60deg) rotate(35deg); }
.visitor-dashboard__welcome-art i:last-of-type { inset: 27px; transform: rotateX(60deg) rotate(-35deg); }
.visitor-dashboard__quick-links { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.visitor-dashboard__quick-links a { display: grid; min-height: 88px; align-content: space-between; padding: 16px; border: 1px solid var(--line); color: var(--ink); background: rgba(255,255,255,.025); }
.visitor-dashboard__quick-links a > span { color: var(--muted); font: 8px var(--mono); letter-spacing: .1em; }
.visitor-dashboard__quick-links strong { display: flex; justify-content: space-between; font-size: 14px; }
.visitor-dashboard__quick-links b { color: var(--mint); }
.visitor-dashboard__intent { display: flex; align-items: end; justify-content: space-between; gap: 16px; padding: 22px 0 14px; }
.visitor-dashboard__intent h2 { margin: 0; font-size: 19px; letter-spacing: -.03em; }
.visitor-dashboard__intent-options { display: flex; flex-wrap: wrap; gap: 7px; }
.visitor-dashboard__intent-options button { min-height: 36px; padding: 0 12px; border: 1px solid var(--line); color: var(--muted); background: transparent; font-size: 10px; cursor: pointer; }
.visitor-dashboard__intent-options button:hover, .visitor-dashboard__intent-options button.is-active { border-color: var(--mint); color: var(--ink); background: rgba(255,114,182,.08); }
.visitor-dashboard__saved, .visitor-dashboard__browse { padding-top: 48px; }
.visitor-dashboard__section-heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.visitor-dashboard__section-heading .visitor-dashboard__eyebrow { margin-bottom: 8px; }
.visitor-dashboard__section-heading h2 { margin: 0; font-size: clamp(24px, 3vw, 34px); letter-spacing: -.04em; }
.visitor-dashboard__section-heading h2 span { margin-left: 7px; color: var(--mint); font: 11px var(--mono); vertical-align: middle; }
.visitor-dashboard__section-heading > a { color: var(--mint); font-size: 11px; }
.visitor-dashboard__search input { width: min(300px, 40vw); min-height: 40px; padding: 0 12px; border: 1px solid var(--line); color: var(--ink); background: transparent; }
.visitor-dashboard__project-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 14px; }
.visitor-project-card { display: flex; min-width: 0; flex-direction: column; overflow: hidden; border: 1px solid var(--line); background: linear-gradient(145deg, rgba(255,255,255,.045), rgba(255,255,255,.012)); }
.visitor-project-card__image { aspect-ratio: 16 / 8; overflow: hidden; border-bottom: 1px solid var(--line); }
.visitor-project-card__image img { width: 100%; height: 100%; object-fit: cover; }
.visitor-project-card__body { display: flex; flex: 1; flex-direction: column; align-items: flex-start; padding: 18px; }
.visitor-project-card__body .visitor-dashboard__eyebrow { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.visitor-project-card__body h3 { margin: 0 0 8px; font-size: 18px; }
.visitor-project-card__body > p:not(.visitor-dashboard__eyebrow) { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.7; }
.visitor-project-card__tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }
.visitor-project-card__tags span { padding: 4px 7px; border: 1px solid var(--line); color: var(--muted); font: 8px var(--mono); }
.visitor-project-card__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: auto; padding-top: 18px; }
.visitor-project-card__actions a, .visitor-project-card__actions button, .visitor-project-card__body > button { padding: 0; border: 0; color: var(--mint); background: transparent; font-size: 10px; cursor: pointer; }
.visitor-dashboard__empty { display: flex; min-height: 100px; align-items: center; gap: 14px; padding: 20px; border: 1px dashed var(--line); color: var(--muted); font-size: 12px; line-height: 1.7; }
.visitor-dashboard__empty span { color: var(--mint); font-size: 28px; }
.visitor-dashboard__footer { display: flex; justify-content: space-between; gap: 16px; padding-top: 25px; margin-top: 52px; border-top: 1px solid var(--line); color: var(--muted); font: 8px var(--mono); letter-spacing: .06em; }
.visitor-dashboard__footer a { color: var(--mint); }
.visitor-dashboard__state { display: grid; min-height: 65vh; align-content: center; justify-items: center; color: var(--muted); }
.visitor-dashboard__state--error { color: #ff9caa; }
.visitor-dashboard__state button { padding: 10px 16px; border: 1px solid var(--line); color: var(--ink); background: transparent; cursor: pointer; }
@media (max-width: 650px) {
  .visitor-dashboard { padding-inline: 18px; }
  .visitor-dashboard__welcome { min-height: 220px; padding: 28px 22px; }
  .visitor-dashboard__welcome-art { width: 88px; height: 88px; margin-left: 12px; font-size: 9px; }
  .visitor-dashboard__welcome-art::before { inset: 8px; }
  .visitor-dashboard__welcome-art i { inset: 18px; }
  .visitor-dashboard__intro { font-size: 12px; }
  .visitor-dashboard__quick-links { grid-template-columns: 1fr; gap: 8px; }
  .visitor-dashboard__quick-links a { min-height: 68px; }
  .visitor-dashboard__intent { align-items: stretch; flex-direction: column; }
  .visitor-dashboard__section-heading { align-items: stretch; flex-direction: column; }
  .visitor-dashboard__search input { width: 100%; }
  .visitor-dashboard__footer { flex-direction: column; line-height: 1.8; }
}
html[data-theme='light'] .visitor-dashboard__welcome,
html[data-theme='light'] .visitor-dashboard__quick-links a,
html[data-theme='light'] .visitor-project-card { background: linear-gradient(145deg, #fff, #f7eff9); }
html[data-theme='light'] .visitor-dashboard__search input { background: #fff; }
</style>
