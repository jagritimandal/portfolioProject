<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AdminDashboard from './components/AdminDashboard.vue'
import CursorFx from './components/CursorFx.vue'
import OrbitalHero from './components/OrbitalHero.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import TechnologyUniverse from './components/TechnologyUniverse.vue'
import { loadVisitorCount } from './services/visitorCounter.js'

const menuOpen = ref(false)
const activeSlide = ref(0)
const menuTilt = ref({ '--menu-tilt-x': '0deg', '--menu-tilt-y': '0deg' })
const visitorCount = ref(null)
const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname === '/admin/'
const slides = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]
let swipeStart = null

function goToSlide(index, addHistory = true) {
  if (index < 0 || index >= slides.length) return
  activeSlide.value = index
  menuOpen.value = false
  nextTick(() => document.getElementById(slides[index].id)?.focus({ preventScroll: true }))
  const hash = `#${slides[index].id}`
  if (window.location.hash !== hash) {
    if (addHistory) window.history.pushState({ slide: slides[index].id }, '', hash)
    else window.history.replaceState({ slide: slides[index].id }, '', hash)
  }
}

function syncSlideFromHash() {
  const index = slides.findIndex((slide) => `#${slide.id}` === window.location.hash)
  if (index >= 0) activeSlide.value = index
}

function handleSlideKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    goToSlide(Math.min(activeSlide.value + 1, slides.length - 1))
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

onMounted(async () => {
  if (isAdminRoute) return
  syncSlideFromHash()
  window.addEventListener('keydown', handleSlideKeydown)
  window.addEventListener('popstate', syncSlideFromHash)
  try {
    visitorCount.value = await loadVisitorCount()
  } catch {
    visitorCount.value = null
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleSlideKeydown)
  window.removeEventListener('popstate', syncSlideFromHash)
})

const skills = [
  { title: 'Backend Development', items: ['Node.js', 'Express.js', '.NET', 'REST API', 'JWT Authentication'] },
  { title: 'Frontend Development', items: ['JavaScript', 'React.js', 'Vue.js', 'HTML5', 'CSS3'] },
  { title: 'Database Management', items: ['MongoDB', 'MySQL', 'PostgreSQL'] },
  { title: 'Programming', items: ['Python', 'JavaScript', 'C#'] },
  { title: 'AI & Machine Learning', items: ['Machine Learning', 'Deep Learning', 'LLMs', 'OpenCV', 'CNN'] },
  { title: 'Cloud & DevOps', items: ['AWS', 'CI/CD', 'Git', 'GitHub', 'Linux'] },
  { title: 'Tools & Design', items: ['VS Code', 'Postman', 'Figma', 'AG Grid'] },
]

const experience = [
  {
    date: '2025 — PRESENT',
    role: 'Full Stack Developer',
    organization: 'HRMS Project · DevFloww',
    description:
      'Led backend architecture and API development, defined database schemas and validation strategies, and implemented role-based authentication and authorization.',
  },
  {
    date: 'JUL 2024 — AUG 2024',
    role: 'AI Intern',
    organization: 'CollegeTips',
    description:
      'Worked on AI-driven content and automation tasks, with exposure to data processing and model evaluation workflows.',
  },
]
</script>

<template>
  <CursorFx />
  <AdminDashboard v-if="isAdminRoute" />
  <div v-else class="site-shell">
    <header class="site-header">
      <a class="wordmark" href="#home" aria-label="Jagriti Mandal, home" @click.prevent="goToSlide(0)">
        <span class="wordmark__mark">JM</span>
        <span>JAGRITI MANDAL</span>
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
        <a class="main-nav__item" data-index="01" href="#about" :aria-current="activeSlide === 1 ? 'page' : undefined" @click.prevent="goToSlide(1)">About</a>
        <a class="main-nav__item" data-index="02" href="#skills" :aria-current="activeSlide === 2 ? 'page' : undefined" @click.prevent="goToSlide(2)">Skills</a>
        <a class="main-nav__item" data-index="03" href="#experience" :aria-current="activeSlide === 3 ? 'page' : undefined" @click.prevent="goToSlide(3)">Experience</a>
        <a class="main-nav__contact" href="#contact" :aria-current="activeSlide === 4 ? 'page' : undefined" @click.prevent="goToSlide(4)">
          Contact <span aria-hidden="true">↗</span>
        </a>
      </nav>
      <ThemeToggle />
    </header>

    <main class="slide-deck" @pointerdown="startSlideSwipe" @pointerup="endSlideSwipe" @pointercancel="swipeStart = null">
      <div class="slide-track" :style="{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }">
      <section v-for="(slide, index) in slides" :key="slide.id" class="slide" :aria-hidden="activeSlide !== index" :inert="activeSlide !== index">
      <section v-if="slide.id === 'home'" id="home" tabindex="-1" class="hero section-wrap">
        <div class="hero__copy">
          <p class="eyebrow"><span class="status-dot"></span> SOFTWARE ENGINEER · INDIA</p>
          <h1>Building thoughtful<br /><span>digital systems.</span></h1>
          <p class="hero__role">Full Stack Developer <i>·</i> AI/ML Developer</p>
          <div class="hero__availability">
            <span class="status-dot"></span>
            <div><small>OPEN TO</small><strong>Full-time roles <i>·</i> Freelance work</strong></div>
          </div>
          <p class="hero__summary">
            I build backend APIs, database-driven applications, and business workflows, while
            collaborating across frontend experiences.
          </p>
          <div class="hero__actions">
            <a class="button button--primary" href="#experience" @click.prevent="goToSlide(3)">
              Explore my experience <span aria-hidden="true">↘</span>
            </a>
            <a class="text-link" href="#contact" @click.prevent="goToSlide(4)">Get in touch <span aria-hidden="true">↗</span></a>
          </div>
          <a class="button button--resume" href="/resume.pdf" download="Jagriti-Mandal-Resume.pdf">
            Download resume <span aria-hidden="true">↓</span>
          </a>
          <p class="hero__note">Python and machine learning fundamentals · B.Tech CSE (Data Science)</p>
        </div>

        <div class="hero__visual">
          <OrbitalHero />
          <div class="hero__stack-card">
            <p class="hero__stack-label">CURRENT TOOLKIT <span>01—03</span></p>
            <div><span>01</span><strong>JavaScript</strong><small>UI / API</small></div>
            <div><span>02</span><strong>Vue + Node</strong><small>Full stack</small></div>
            <div><span>03</span><strong>MySQL</strong><small>Data layer</small></div>
          </div>
          <div class="hero__visual-caption"><span>01</span> SYSTEMS IN MOTION</div>
          <div class="hero__visual-index">FIG. 001</div>
        </div>
        <div class="hero__scroll" aria-hidden="true"><span></span> USE THE MENU OR ARROWS</div>
      </section>

      <section v-else-if="slide.id === 'about'" id="about" tabindex="-1" class="about section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">01 / A LITTLE ABOUT ME</p>
          <h2>Curious by nature.<br /><span>Practical by design.</span></h2>
        </div>
        <div class="about__body">
          <p>
            I’m Jagriti, a software engineer focused on full-stack development and applied AI/ML.
            My work includes backend APIs, database-driven applications, authentication, and
            business workflows.
          </p>
          <p>
            At DevFloww, I’ve contributed to full-stack development and backend work on an HRMS
            project. During my internship at CollegeTips, I worked on AI-driven content and
            automation tasks and gained exposure to data processing and model evaluation.
          </p>
          <div class="about__education">
            <span class="about__education-label">EDUCATION</span>
            <span>B.Tech CSE (Data Science)</span>
            <span>Future Institute of Engineering and Management · CGPA 8.75</span>
          </div>
        </div>
      </section>

      <section v-else-if="slide.id === 'skills'" id="skills" tabindex="-1" class="skills section-wrap section-block">
        <div class="section-heading section-heading--row">
          <div>
            <p class="eyebrow">02 / TOOLKIT</p>
            <h2>Skills with<br /><span>real-world context.</span></h2>
          </div>
          <p class="section-heading__aside">
            Technologies I’ve used in development work and practical learning. No arbitrary
            proficiency scores.
          </p>
        </div>
        <TechnologyUniverse :skills="skills" />
        <p class="skills__footnote">Specific tools and cloud experience can be added once confirmed.</p>
      </section>

      <section v-else-if="slide.id === 'experience'" id="experience" tabindex="-1" class="experience section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">03 / EXPERIENCE</p>
          <h2>Learning through<br /><span>shipping real work.</span></h2>
        </div>
        <div class="experience-stage">
          <svg class="experience-stage__network" viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 252 180 130 360 230 560 84 760 197 960 78 1200 165M95 0l130 315 215-180 150 205 200-228 210 245 200-135M0 90l330 120 165-170 290 230 210-170 205 75" />
            <circle cx="180" cy="130" r="3" /><circle cx="560" cy="84" r="4" /><circle cx="960" cy="78" r="3" /><circle cx="760" cy="197" r="3" />
          </svg>
          <aside class="experience-console" aria-label="Career overview">
            <div class="experience-console__top"><span><i></i> CAREER TRACE</span><small>JM / 03</small></div>
            <p class="experience-console__file">PROFESSIONAL_PROFILE.LOG</p>
            <div class="experience-console__line"><span>FOCUS</span><strong>Full Stack<br />Applied AI / ML</strong></div>
            <div class="experience-console__line"><span>STATUS</span><strong>Open to opportunities</strong></div>
            <div class="experience-console__signal"><i></i> EXPERIENCE INDEX READY</div>
          </aside>
          <div class="experience-list" @pointerdown.stop @pointerup.stop>
          <article v-for="(item, index) in experience" :key="item.role" class="experience-item">
            <div class="experience-item__top"><span class="experience-item__index">0{{ index + 1 }}</span><span class="experience-item__date">{{ item.date }}</span></div>
            <div class="experience-item__content">
              <h3>{{ item.role }}</h3>
              <p class="experience-item__org">{{ item.organization }}</p>
              <p class="experience-item__description">{{ item.description }}</p>
            </div>
            <span class="experience-item__signal"><i></i> CAREER RECORD</span>
          </article>
        </div>
        </div>
      </section>

      <section v-else-if="slide.id === 'contact'" id="contact" tabindex="-1" class="contact section-wrap section-block">
        <div class="contact-panel">
          <div>
            <p class="eyebrow">04 / NEXT STEPS</p>
            <h2>Have a good<br /><span>problem to solve?</span></h2>
          </div>
          <div class="contact-panel__action">
            <p>
              I’m open to conversations about software roles, freelance projects, and technical
              collaboration.
            </p>
            <a class="button button--light" href="mailto:jagritimandal484@gmail.com">
              Email me <span aria-hidden="true">↗</span>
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
        <span class="wordmark__mark">JM</span>
        <span>JAGRITI MANDAL</span>
      </a>
      <p>Full Stack Developer · AI/ML Developer</p>
      <a href="#home" @click.prevent="goToSlide(0)">Back to home ↑</a>
      <p class="site-footer__counter" aria-live="polite">
        <span>ALL-TIME VISITORS</span>
        <strong>{{ visitorCount ?? '—' }}</strong>
      </p>
    </footer>
  </div>
</template>
