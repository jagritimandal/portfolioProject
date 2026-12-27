<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AdminDashboard from './components/AdminDashboard.vue'
import CursorFx from './components/CursorFx.vue'
import OrbitalHero from './components/OrbitalHero.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import TechnologyUniverse from './components/TechnologyUniverse.vue'
import VisitorDashboard from './components/VisitorDashboard.vue'
import { loadPortfolioContent } from './services/portfolioContent.js'
import { loadVisitorCount } from './services/visitorCounter.js'

const menuOpen = ref(false)
const activeSlide = ref(0)
const menuTilt = ref({ '--menu-tilt-x': '0deg', '--menu-tilt-y': '0deg' })
const visitorCount = ref(null)
const portfolio = ref({ profile: {}, skills: [], experience: [], projects: [], services: [], resume: null })
const contentLoaded = ref(false)
const contentError = ref(false)
const activeContactMode = ref('message')
const contactBusy = ref(false)
const contactNotice = ref('')
const contactError = ref('')
const dailySubmissionLimit = 5
const dailySubmissionCount = ref(readDailySubmissionCount())
const contactForm = ref({ name: '', email: '', message: '' })
const meetingForm = ref({ name: '', email: '', preferredDate: '', preferredTimeSlot: '', customPreferredTime: '', message: '' })
const isAdminRoute = /^\/(?:admin|signin|login)(?:\/|$)/i.test(window.location.pathname)
const isVisitorRoute = /^\/visitor(?:\/|$)/i.test(window.location.pathname)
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
  if (typeof href !== 'string') return null
  let id
  if (href.startsWith('#')) id = href.slice(1).toLowerCase()
  else if (href.startsWith('/') && !href.startsWith('//')) id = href.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '').toLowerCase()
  else return null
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
const todayDate = computed(() => {
  const date = new Date()
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 10)
})
const suggestedMeetingTimes = [
  '10:00', '10:30', '11:00', '11:30', '12:00',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
]
const meetingTimeZone = 'Asia/Kolkata'
const linkedinHref = computed(() => {
  try {
    const url = new URL(profile.value.linkedinUrl)
    return url.protocol === 'https:' && ['linkedin.com', 'www.linkedin.com'].includes(url.hostname) ? url.href : ''
  } catch {
    return ''
  }
})
const whatsappHref = computed(() => {
  const phone = String(profile.value.whatsappNumber || '').replace(/\D/g, '')
  return phone ? `https://wa.me/${phone}` : ''
})
let swipeStart = null
let dailyCountTimer = null

function indiaDateKey() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

function readDailySubmissionCount() {
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio:daily-contact-limit') || '{}')
    return saved.date === indiaDateKey() ? Math.min(dailySubmissionLimit, Math.max(0, Number(saved.count) || 0)) : 0
  } catch {
    return 0
  }
}

function saveDailySubmissionCount(count) {
  dailySubmissionCount.value = Math.min(dailySubmissionLimit, count)
  try {
    localStorage.setItem('portfolio:daily-contact-limit', JSON.stringify({ date: indiaDateKey(), count: dailySubmissionCount.value }))
  } catch {
    // The server-side limit still applies when browser storage is unavailable.
  }
}

async function submitContactRequest(type) {
  dailySubmissionCount.value = readDailySubmissionCount()
  if (dailySubmissionCount.value >= dailySubmissionLimit) {
    contactError.value = 'You have reached today’s limit of five contact or meeting requests.'
    return
  }
  contactBusy.value = true
  contactError.value = ''
  contactNotice.value = ''
  const form = type === 'meetings' ? meetingForm : contactForm
  try {
    const body = type === 'meetings'
      ? {
          name: form.value.name,
          email: form.value.email,
          preferredTimes: `${form.value.preferredDate} at ${form.value.preferredTimeSlot === 'other' ? form.value.customPreferredTime : form.value.preferredTimeSlot} (${meetingTimeZone})`,
          message: form.value.message,
        }
      : form.value
    const response = await fetch(type === 'meetings' ? '/api/meeting-requests' : '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || 'Your request could not be sent. Please try again.')
    contactNotice.value = type === 'meetings'
      ? 'Your meeting request was received. I’ll reply by email to arrange a time.'
      : 'Your message was received. I’ll get back to you by email.'
    saveDailySubmissionCount(dailySubmissionCount.value + 1)
    form.value = type === 'meetings'
      ? { name: '', email: '', preferredDate: '', preferredTimeSlot: '', customPreferredTime: '', message: '' }
      : { name: '', email: '', message: '' }
  } catch (error) {
    contactError.value = error.message
  } finally {
    contactBusy.value = false
  }
}

function formatMeetingTime(time) {
  const [hourValue, minute] = time.split(':')
  const hour = Number(hourValue)
  const period = hour >= 12 ? 'PM' : 'AM'
  return `${hour % 12 || 12}:${minute} ${period}`
}

function goToSlide(index, addHistory = true) {
  if (index < 0 || index >= slides.value.length) return
  activeSlide.value = index
  menuOpen.value = false
  nextTick(() => document.getElementById(slides.value[index]?.id)?.focus({ preventScroll: true }))
  const pageId = slides.value[index].id
  const destination = '/'
  if (`${window.location.pathname}${window.location.hash}` !== destination || window.history.state?.slide !== pageId) {
    if (addHistory) window.history.pushState({ slide: pageId }, '', destination)
    else window.history.replaceState({ slide: pageId }, '', destination)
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
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
  const pathPageId = path ? menuPageId(`/${path}`) : null
  const hasExplicitRoute = Boolean(window.location.hash || path)
  const statePageId = !hasExplicitRoute && typeof window.history.state?.slide === 'string' ? window.history.state.slide : null
  const pageId = menuPageId(window.location.hash) || pathPageId || statePageId
  const index = pageId ? slideIndex(pageId) : -1
  if (index >= 0) {
    activeSlide.value = index
    const destination = '/'
    if (`${window.location.pathname}${window.location.hash}` !== destination) {
      window.history.replaceState({ slide: pageId }, '', destination)
    }
    return
  }
  activeSlide.value = 0
  if (window.location.pathname !== '/' || (window.location.hash && window.location.hash !== '#home')) {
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
  if (isAdminRoute || isVisitorRoute) return
  dailySubmissionCount.value = readDailySubmissionCount()
  dailyCountTimer = window.setInterval(() => {
    dailySubmissionCount.value = readDailySubmissionCount()
  }, 60_000)
  window.addEventListener('keydown', handleSlideKeydown)
  window.addEventListener('hashchange', syncSlideFromHash)
  window.addEventListener('popstate', syncSlideFromHash)
  refreshPortfolioContent()
  loadVisitorCount().then((count) => { visitorCount.value = count }).catch(() => { visitorCount.value = null })
})

onBeforeUnmount(() => {
  if (dailyCountTimer !== null) window.clearInterval(dailyCountTimer)
  window.removeEventListener('keydown', handleSlideKeydown)
  window.removeEventListener('hashchange', syncSlideFromHash)
  window.removeEventListener('popstate', syncSlideFromHash)
})

</script>

<template>
  <CursorFx />
  <AdminDashboard v-if="isAdminRoute" />
  <VisitorDashboard v-else-if="isVisitorRoute" />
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
          <div class="contact-panel__intro">
            <p class="eyebrow">{{ profile.contactEyebrow }}</p>
            <h2>{{ profile.contactHeading }}<br /><span>{{ profile.contactHeadingAccent }}</span></h2>
            <p class="contact-panel__description">{{ profile.contactDescription }}</p>
            <div class="contact-direct-links" aria-label="Other ways to contact me">
              <a v-if="profile.contactEmail" :href="`mailto:${profile.contactEmail}`">Email directly <span aria-hidden="true">↗</span></a>
              <a v-if="linkedinHref" :href="linkedinHref" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
              <a v-if="whatsappHref" :href="whatsappHref" target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div class="contact-form-card">
            <div class="contact-mode-switch" role="tablist" aria-label="Choose how to contact Jagriti">
              <button type="button" role="tab" :aria-selected="activeContactMode === 'message'" :class="{ 'is-active': activeContactMode === 'message' }" @click="activeContactMode = 'message'; contactNotice = ''; contactError = ''">Send a message</button>
              <button type="button" role="tab" :aria-selected="activeContactMode === 'meeting'" :class="{ 'is-active': activeContactMode === 'meeting' }" @click="activeContactMode = 'meeting'; contactNotice = ''; contactError = ''">Request a meeting</button>
            </div>
            <p class="contact-form__limit">{{ dailySubmissionLimit - dailySubmissionCount }} of {{ dailySubmissionLimit }} contact or meeting requests left today (IST).</p>
            <form v-if="activeContactMode === 'message'" class="contact-form" @submit.prevent="submitContactRequest('contact')">
              <label>Name<input v-model="contactForm.name" type="text" maxlength="200" autocomplete="name" required /></label>
              <label>Email<input v-model="contactForm.email" type="email" maxlength="320" autocomplete="email" required /></label>
              <label>Message<textarea v-model="contactForm.message" rows="4" maxlength="5000" required></textarea></label>
              <button class="button button--light" type="submit" :disabled="contactBusy || dailySubmissionCount >= dailySubmissionLimit">{{ contactBusy ? 'Sending…' : 'Send message' }} <span aria-hidden="true">↗</span></button>
            </form>
            <form v-else class="contact-form" @submit.prevent="submitContactRequest('meetings')">
              <label>Name<input v-model="meetingForm.name" type="text" maxlength="200" autocomplete="name" required /></label>
              <label>Email<input v-model="meetingForm.email" type="email" maxlength="320" autocomplete="email" required /></label>
              <div class="contact-form__datetime">
                <label>Preferred date<input v-model="meetingForm.preferredDate" type="date" :min="todayDate" required /></label>
                <label>Suggested time (IST)<select v-model="meetingForm.preferredTimeSlot" class="contact-form__time-select" required>
                  <option value="" disabled>Select a time</option>
                  <option v-for="time in suggestedMeetingTimes" :key="time" :value="time">{{ formatMeetingTime(time) }} IST</option>
                  <option value="other">Other time…</option>
                </select></label>
              </div>
              <label v-if="meetingForm.preferredTimeSlot === 'other'">Choose time (IST)<input v-model="meetingForm.customPreferredTime" type="time" lang="en-US" step="900" required />
                <small class="contact-form__time-hint">Use the clock picker. <template v-if="meetingForm.customPreferredTime">Selected: {{ formatMeetingTime(meetingForm.customPreferredTime) }} IST.</template></small>
              </label>
              <label>Message (optional)<textarea v-model="meetingForm.message" rows="3" maxlength="5000"></textarea></label>
              <button class="button button--light" type="submit" :disabled="contactBusy || dailySubmissionCount >= dailySubmissionLimit">{{ contactBusy ? 'Sending…' : 'Request a meeting' }} <span aria-hidden="true">↗</span></button>
            </form>
            <p v-if="contactError" class="contact-form__feedback is-error" role="alert">{{ contactError }}</p>
            <p v-if="contactNotice" class="contact-form__feedback" role="status">{{ contactNotice }}</p>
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
