<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AdminDashboard from './components/AdminDashboard.vue'
import CursorFx from './components/CursorFx.vue'
import OrbitalHero from './components/OrbitalHero.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import TechnologyUniverse from './components/TechnologyUniverse.vue'
import { loadPortfolioContent } from './services/portfolioContent.js'
import { loadVisitorCount } from './services/visitorCounter.js'

const menuOpen = ref(false)
const activeSlide = ref(0)
const menuTilt = ref({ '--menu-tilt-x': '0deg', '--menu-tilt-y': '0deg' })
const visitorCount = ref(null)
const portfolio = ref({ profile: {}, skills: [], experience: [], projects: [], services: [], resume: null })
const contentLoaded = ref(false)
const contentError = ref(false)
const isAdminRoute = ['/admin', '/admin/', '/signin', '/signin/', '/login', '/login/'].includes(window.location.pathname)
const pageDefinitions = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
]
const pageAliases = { project: 'projects', service: 'services' }
function menuPageId(href) {
  if (typeof href !== 'string' || !href.startsWith('#')) return null
  const id = href.slice(1).toLowerCase()
  const pageId = pageAliases[id] || id
  return pageDefinitions.some((page) => page.id === pageId) ? pageId : null
}
const primaryMenus = computed(() => portfolio.value.menus || [])
const slides = computed(() => {
  const linkedPages = new Set(primaryMenus.value.map((item) => menuPageId(item.href)).filter(Boolean))
  return pageDefinitions.filter((page) => page.id === 'home' || linkedPages.has(page.id))
})
const profile = computed(() => portfolio.value.profile || {})
const skills = computed(() => portfolio.value.skills || [])
const experience = computed(() => portfolio.value.experience || [])
const projects = computed(() => portfolio.value.projects || [])
const services = computed(() => portfolio.value.services || [])
const resume = computed(() => portfolio.value.resume || {})
let swipeStart = null

function goToSlide(index, addHistory = true) {
  if (index < 0 || index >= slides.value.length) return
  activeSlide.value = index
  menuOpen.value = false
  nextTick(() => document.getElementById(slides.value[index]?.id)?.focus({ preventScroll: true }))
  const hash = `#${slides.value[index].id}`
  if (window.location.hash !== hash) {
    if (addHistory) window.history.pushState({ slide: slides.value[index].id }, '', hash)
    else window.history.replaceState({ slide: slides.value[index].id }, '', hash)
  }
}

function slideIndex(id) {
  return slides.value.findIndex((slide) => slide.id === id)
}

function goToSection(id) {
  const index = slideIndex(id)
  if (index >= 0) goToSlide(index)
}

function goToMenuItem(event, item) {
  const pageId = menuPageId(item.href)
  const index = pageId ? slideIndex(pageId) : -1
  if (index < 0) return
  event.preventDefault()
  goToSlide(index)
}

function syncSlideFromHash() {
  const pageId = menuPageId(window.location.hash)
  const index = pageId ? slideIndex(pageId) : -1
  if (index >= 0) {
    activeSlide.value = index
    if (window.location.hash !== `#${pageId}`) {
      window.history.replaceState({ slide: pageId }, '', `#${pageId}`)
    }
    return
  }
  activeSlide.value = 0
  if (window.location.hash && window.location.hash !== '#home') {
    window.history.replaceState({ slide: 'home' }, '', '#home')
  }
}

function handleSlideKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    goToSlide(Math.min(activeSlide.value + 1, slides.value.length - 1))
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goToSlide(Math.max(activeSlide.value - 1, 0))
  }
}

function startSlideSwipe(event) {
  if (event.pointerType === 'touch') swipeStart = { x: event.clientX, y: event.clientY }
}

function endSlideSwipe(event) {
  if (!swipeStart || event.pointerType !== 'touch') return
  const deltaX = event.clientX - swipeStart.x
  const deltaY = event.clientY - swipeStart.y
  swipeStart = null
  if (Math.abs(deltaX) < 55 || Math.abs(deltaX) <= Math.abs(deltaY)) return
  goToSlide(activeSlide.value + (deltaX < 0 ? 1 : -1))
}

function tiltMenu(event) {
  if (event.pointerType !== 'mouse') return
  const bounds = event.currentTarget.getBoundingClientRect()
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5
  menuTilt.value = {
    '--menu-tilt-x': `${vertical * -5}deg`,
    '--menu-tilt-y': `${horizontal * 7}deg`,
  }
}

function resetMenuTilt() {
  menuTilt.value = { '--menu-tilt-x': '0deg', '--menu-tilt-y': '0deg' }
}

async function refreshPortfolioContent() {
  contentError.value = false
  contentLoaded.value = false
  try {
    portfolio.value = await loadPortfolioContent()
    syncSlideFromHash()
    const profileData = portfolio.value.profile || {}
    document.title = profileData.pageTitle || `${profileData.fullName || 'Portfolio'} | Portfolio`
    document.querySelector('meta[name="description"]')?.setAttribute('content', profileData.metaDescription || profileData.heroSummary || '')
  } catch {
    contentError.value = true
  } finally {
    contentLoaded.value = true
  }
}

onMounted(async () => {
  if (isAdminRoute) return
  window.addEventListener('keydown', handleSlideKeydown)
  window.addEventListener('popstate', syncSlideFromHash)
  refreshPortfolioContent()
  loadVisitorCount().then((count) => { visitorCount.value = count }).catch(() => { visitorCount.value = null })
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleSlideKeydown)
  window.removeEventListener('popstate', syncSlideFromHash)
})

</script>

<template>
  <CursorFx />
  <AdminDashboard v-if="isAdminRoute" />
  <main v-else-if="!contentLoaded || contentError" class="site-content-status" aria-live="polite">
    <p v-if="contentError">Portfolio content could not be loaded.</p>
    <p v-else>Loading portfolio…</p>
    <button v-if="contentError" type="button" @click="refreshPortfolioContent">Try again</button>
  </main>
  <div v-else class="site-shell">
    <header class="site-header">
      <a class="wordmark" href="#home" :aria-label="`${profile.fullName}, home`" @click.prevent="goToSection('home')">
        <span class="wordmark__mark">{{ profile.monogram }}</span>
        <span>{{ profile.fullName }}</span>
      </a>

      <button
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        @click="menuOpen = !menuOpen"
      >
        <span></span><span></span>
        <span class="sr-only">Toggle navigation</span>
      </button>

      <nav
        id="primary-navigation"
        class="main-nav"
        :class="{ 'main-nav--open': menuOpen }"
        :style="menuTilt"
        @pointermove="tiltMenu"
        @pointerleave="resetMenuTilt"
      >
        <span class="main-nav__surface" aria-hidden="true"></span>
        <a
          v-for="(item, index) in primaryMenus"
          :key="item.id"
          :class="item.href === '#contact' ? 'main-nav__contact' : 'main-nav__item'"
          :data-index="String(index + 1).padStart(2, '0')"
          :href="item.href"
          :aria-current="menuPageId(item.href) && activeSlide === slideIndex(menuPageId(item.href)) ? 'page' : undefined"
          @click="goToMenuItem($event, item)"
        >
          {{ item.label }}<span v-if="item.href === '#contact'" aria-hidden="true">↗</span>
        </a>
        <a class="main-nav__item main-nav__signin" data-index="06" href="/signin">Sign in</a>
      </nav>
      <ThemeToggle />
    </header>

    <main class="slide-deck" @pointerdown="startSlideSwipe" @pointerup="endSlideSwipe" @pointercancel="swipeStart = null">
      <div class="slide-track" :style="{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }">
      <section v-for="(slide, index) in slides" :key="slide.id" class="slide" :aria-hidden="activeSlide !== index" :inert="activeSlide !== index">
      <section v-if="slide.id === 'home'" id="home" tabindex="-1" class="hero section-wrap">
        <div class="hero__copy">
          <p class="eyebrow"><span class="status-dot"></span>{{ profile.heroEyebrow }}</p>
          <h1>{{ profile.heroTitle }}<br /><span>{{ profile.heroTitleAccent }}</span></h1>
          <p class="hero__role">{{ profile.roleTitle }}</p>
          <div class="hero__availability">
            <span class="status-dot"></span>
            <div><small>{{ profile.availabilityLabel }}</small><strong>{{ profile.availability }}</strong></div>
          </div>
          <p class="hero__summary">{{ profile.heroSummary }}</p>
          <div class="hero__actions">
            <a class="button button--primary" href="#experience" @click.prevent="goToSection('experience')">{{ profile.heroExperienceLabel }} <span aria-hidden="true">↘</span>
            </a>
            <a class="text-link" href="#contact" @click.prevent="goToSection('contact')">{{ profile.heroContactLabel }} <span aria-hidden="true">↗</span></a>
          </div>
          <a class="button button--resume" :href="resume.url" :download="resume.fileName" v-if="resume.url">
            {{ profile.resumeLabel }} <span aria-hidden="true">↓</span>
          </a>
          <p class="hero__note">{{ profile.heroNote }}</p>
        </div>

        <div class="hero__visual">
          <OrbitalHero />
          <div class="hero__stack-card">
            <p class="hero__stack-label">{{ profile.toolkitLabel }} <span>01—03</span></p>
            <div><span>01</span><strong>{{ profile.toolkitOne }}</strong><small>{{ profile.toolkitOneMeta }}</small></div>
            <div><span>02</span><strong>{{ profile.toolkitTwo }}</strong><small>{{ profile.toolkitTwoMeta }}</small></div>
            <div><span>03</span><strong>{{ profile.toolkitThree }}</strong><small>{{ profile.toolkitThreeMeta }}</small></div>
          </div>
          <div class="hero__visual-caption"><span>01</span> SYSTEMS IN MOTION</div>
          <div class="hero__visual-index">FIG. 001</div>
        </div>
        <div class="hero__scroll" aria-hidden="true"><span></span> USE THE MENU OR ARROWS</div>
      </section>

      <section v-else-if="slide.id === 'about'" id="about" tabindex="-1" class="about section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">{{ profile.aboutEyebrow }}</p>
          <h2>{{ profile.aboutHeading }}<br /><span>{{ profile.aboutHeadingAccent }}</span></h2>
        </div>
        <div class="about__body">
          <p>{{ profile.aboutParagraphOne }}</p><p>{{ profile.aboutParagraphTwo }}</p>
          <div class="about__education">
            <span class="about__education-label">{{ profile.educationLabel }}</span>
            <span>{{ profile.degree }}</span><span>{{ profile.institution }} · {{ profile.academicResult }}</span>
          </div>
        </div>
      </section>

      <section v-else-if="slide.id === 'skills'" id="skills" tabindex="-1" class="skills section-wrap section-block">
        <div class="section-heading section-heading--row">
          <div>
            <p class="eyebrow">{{ profile.skillsEyebrow }}</p>
            <h2>{{ profile.skillsHeading }}<br /><span>{{ profile.skillsHeadingAccent }}</span></h2>
          </div>
          <p class="section-heading__aside">{{ profile.skillsAside }}</p>
        </div>
        <TechnologyUniverse :skills="skills" :monogram="profile.monogram" :hint="profile.skillsHint" :caption="profile.skillsCaption" />
        <p class="skills__footnote">{{ profile.skillsFootnote }}</p>
      </section>

      <section v-else-if="slide.id === 'experience'" id="experience" tabindex="-1" class="experience section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">{{ profile.experienceEyebrow }}</p>
          <h2>{{ profile.experienceHeading }}<br /><span>{{ profile.experienceHeadingAccent }}</span></h2>
        </div>
        <div class="experience-stage">
          <svg class="experience-stage__network" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 252 180 130 360 230 560 84 760 197 960 78 1200 165M95 0l130 315 215-180 150 205 200-228 210 245 200-135M0 90l330 120 165-170 290 230 210-170 205 75" />
            <circle cx="180" cy="130" r="3" /><circle cx="560" cy="84" r="4" /><circle cx="960" cy="78" r="3" /><circle cx="760" cy="197" r="3" />
          </svg>
          <aside class="experience-console" aria-label="Career overview">
            <div class="experience-console__top"><span><i></i> {{ profile.experienceConsoleLabel }}</span><small>{{ profile.monogram }} / 03</small></div>
            <p class="experience-console__file">{{ profile.experienceFileLabel }}</p>
            <div class="experience-console__line"><span>FOCUS</span><strong>{{ profile.experienceFocus }}</strong></div>
            <div class="experience-console__line"><span>STATUS</span><strong>{{ profile.experienceStatus }}</strong></div>
            <div class="experience-console__signal"><i></i> {{ profile.experienceSignal }}</div>
          </aside>
          <div class="experience-list" @pointerdown.stop @pointerup.stop>
          <p v-if="!experience.length" class="experience-empty">No experience entries are published yet.</p>
          <article v-for="(item, index) in experience" :key="item.role" class="experience-item">
            <div class="experience-item__top"><span class="experience-item__index">0{{ index + 1 }}</span><span class="experience-item__date">{{ item.date }}</span></div>
            <div class="experience-item__content">
              <h3>{{ item.role }}</h3>
              <p class="experience-item__org">{{ item.organization }}</p>
              <p class="experience-item__description">{{ item.description }}</p>
            </div>
            <span class="experience-item__signal"><i></i> {{ profile.experienceRecordLabel }}</span>
          </article>
        </div>
        </div>
      </section>

      <section v-else-if="slide.id === 'projects'" id="projects" tabindex="-1" class="portfolio-section section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">{{ profile.projectsEyebrow }}</p>
          <h2>{{ profile.projectsHeading }}<br /><span>{{ profile.projectsHeadingAccent }}</span></h2>
        </div>
        <div v-if="projects.length" class="portfolio-card-grid">
          <article v-for="project in projects" :key="project.id || project.slug || project.title" class="portfolio-card">
            <img v-if="project.imageUrl" class="portfolio-card__image" :src="project.imageUrl" :alt="project.title" loading="lazy" />
            <div class="portfolio-card__body">
              <p v-if="project.slug" class="portfolio-card__eyebrow">{{ project.slug }}</p>
              <h3>{{ project.title }}</h3>
              <p>{{ project.description }}</p>
              <div v-if="project.technologies?.length" class="portfolio-card__tags"><span v-for="technology in project.technologies" :key="technology">{{ technology }}</span></div>
              <div class="portfolio-card__links">
                <a v-if="project.liveUrl" :href="project.liveUrl" target="_blank" rel="noreferrer">Live project ↗</a>
                <a v-if="project.repositoryUrl" :href="project.repositoryUrl" target="_blank" rel="noreferrer">Source code ↗</a>
              </div>
            </div>
          </article>
        </div>
        <p v-else class="portfolio-empty">No projects are published yet.</p>
      </section>

      <section v-else-if="slide.id === 'services'" id="services" tabindex="-1" class="portfolio-section section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">{{ profile.servicesEyebrow }}</p>
          <h2>{{ profile.servicesHeading }}<br /><span>{{ profile.servicesHeadingAccent }}</span></h2>
        </div>
        <div v-if="services.length" class="portfolio-card-grid portfolio-card-grid--services">
          <article v-for="service in services" :key="service.id || service.title" class="portfolio-card portfolio-card--service">
            <div class="portfolio-card__body">
              <p class="portfolio-card__eyebrow">{{ profile.fullName }}</p>
              <h3>{{ service.title }}</h3>
              <p>{{ service.description }}</p>
              <ul v-if="service.features?.length" class="portfolio-card__features"><li v-for="feature in service.features" :key="feature">{{ feature }}</li></ul>
            </div>
          </article>
        </div>
        <p v-else class="portfolio-empty">No services are published yet.</p>
      </section>

      <section v-else-if="slide.id === 'contact'" id="contact" tabindex="-1" class="contact section-wrap section-block">
        <div class="contact-panel">
          <div>
            <p class="eyebrow">{{ profile.contactEyebrow }}</p>
            <h2>{{ profile.contactHeading }}<br /><span>{{ profile.contactHeadingAccent }}</span></h2>
          </div>
          <div class="contact-panel__action">
            <p>{{ profile.contactDescription }}</p>
            <a class="button button--light" :href="`mailto:${profile.contactEmail}`">
              {{ profile.contactActionLabel }} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div class="contact-panel__orbit" aria-hidden="true"></div>
        </div>
      </section>
      </section>
      </div>
      <nav class="slide-controls" aria-label="Slide navigation">
        <button type="button" :disabled="activeSlide === 0" aria-label="Previous slide" @click="goToSlide(activeSlide - 1)">←</button>
        <button type="button" :disabled="activeSlide === slides.length - 1" aria-label="Next slide" @click="goToSlide(activeSlide + 1)">→</button>
      </nav>
    </main>

    <footer class="site-footer section-wrap">
      <a class="wordmark" href="#home" @click.prevent="goToSlide(0)">
        <span class="wordmark__mark">{{ profile.monogram }}</span>
        <span>{{ profile.fullName }}</span>
      </a>
      <p>{{ profile.footerRole }}</p>
      <a href="#home" @click.prevent="goToSlide(0)">{{ profile.footerBackLabel }}</a>
      <p class="site-footer__counter" aria-live="polite">
        <span>{{ profile.visitorCountLabel }}</span>
        <strong>{{ visitorCount ?? '—' }}</strong>
      </p>
    </footer>
  </div>
</template>
