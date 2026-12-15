<script setup>
import { onMounted, ref } from 'vue'
import AdminDashboard from './components/AdminDashboard.vue'
import OrbitalHero from './components/OrbitalHero.vue'
import { loadVisitorCount } from './services/visitorCounter.js'

const menuOpen = ref(false)
const visitorCount = ref(null)
const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname === '/admin/'

onMounted(async () => {
  if (isAdminRoute) return
  try {
    visitorCount.value = await loadVisitorCount()
  } catch {
    visitorCount.value = null
  }
})

const skills = [
  { title: 'Backend', items: 'Node.js · Express.js · C#/.NET · REST APIs' },
  { title: 'Frontend', items: 'Vue.js · Flutter' },
  { title: 'Databases', items: 'MySQL · PostgreSQL · MongoDB' },
  { title: 'AI / ML', items: 'Python fundamentals · Machine learning fundamentals' },
]

const experience = [
  {
    date: 'APR 2026 — PRESENT',
    role: 'Backend Lead',
    organization: 'HRMS Project · DevFloww',
    description:
      'Led backend architecture and API development, defined database schemas and validation strategies, and implemented role-based authentication and authorization.',
  },
  {
    date: '2025 — PRESENT',
    role: 'Full Stack Developer',
    organization: 'DevFloww',
    description:
      'Built and maintained APIs, business workflows, database structures, and authentication features while collaborating with frontend teams.',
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
  <AdminDashboard v-if="isAdminRoute" />
  <div v-else class="site-shell">
    <header class="site-header">
      <a class="wordmark" href="#home" aria-label="Jagriti Mandal, home">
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

      <nav id="primary-navigation" class="main-nav" :class="{ 'main-nav--open': menuOpen }">
        <a href="#about" @click="menuOpen = false">About</a>
        <a href="#skills" @click="menuOpen = false">Skills</a>
        <a href="#experience" @click="menuOpen = false">Experience</a>
        <a class="main-nav__contact" href="#contact" @click="menuOpen = false">
          Contact <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>

    <main>
      <section id="home" class="hero section-wrap">
        <div class="hero__copy">
          <p class="eyebrow"><span class="status-dot"></span> SOFTWARE ENGINEER · INDIA</p>
          <h1>Building thoughtful<br /><span>digital systems.</span></h1>
          <p class="hero__role">Full Stack Developer <i>·</i> AI/ML Developer</p>
          <p class="hero__summary">
            I build backend APIs, database-driven applications, and business workflows, while
            collaborating across frontend experiences.
          </p>
          <div class="hero__actions">
            <a class="button button--primary" href="#experience">
              Explore my experience <span aria-hidden="true">↘</span>
            </a>
            <a class="text-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
          </div>
          <p class="hero__note">Python and machine learning fundamentals · B.Tech CSE (Data Science)</p>
        </div>

        <div class="hero__visual">
          <OrbitalHero />
          <div class="hero__visual-caption"><span>01</span> SYSTEMS IN MOTION</div>
          <div class="hero__visual-index">FIG. 001</div>
        </div>
        <div class="hero__scroll" aria-hidden="true"><span></span> SCROLL TO EXPLORE</div>
      </section>

      <section id="about" class="about section-wrap section-block">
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

      <section id="skills" class="skills section-wrap section-block">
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
        <div class="skill-grid">
          <article v-for="(skill, index) in skills" :key="skill.title" class="skill-card">
            <div class="skill-card__top"><span>0{{ index + 1 }}</span><span>↗</span></div>
            <h3>{{ skill.title }}</h3>
            <p>{{ skill.items }}</p>
          </article>
        </div>
        <p class="skills__footnote">Specific tools and cloud experience can be added once confirmed.</p>
      </section>

      <section id="experience" class="experience section-wrap section-block">
        <div class="section-heading">
          <p class="eyebrow">03 / EXPERIENCE</p>
          <h2>Learning through<br /><span>shipping real work.</span></h2>
        </div>
        <div class="experience-list">
          <article v-for="(item, index) in experience" :key="item.role" class="experience-item">
            <div class="experience-item__index">0{{ index + 1 }}</div>
            <div class="experience-item__content">
              <p class="experience-item__date">{{ item.date }}</p>
              <h3>{{ item.role }}</h3>
              <p class="experience-item__org">{{ item.organization }}</p>
              <p class="experience-item__description">{{ item.description }}</p>
            </div>
            <span class="experience-item__arrow" aria-hidden="true">↗</span>
          </article>
        </div>
        <p class="experience__note">
          The two DevFloww entries are shown as listed on my resume; role dates and relationship are
          being confirmed.
        </p>
      </section>

      <section id="contact" class="contact section-wrap section-block">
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
    </main>

    <footer class="site-footer section-wrap">
      <a class="wordmark" href="#home">
        <span class="wordmark__mark">JM</span>
        <span>JAGRITI MANDAL</span>
      </a>
      <p>Full Stack Developer · AI/ML Developer</p>
      <a href="#home">Back to top ↑</a>
      <p class="site-footer__counter" aria-live="polite">
        <span>ALL-TIME VISITORS</span>
        <strong>{{ visitorCount ?? '—' }}</strong>
      </p>
    </footer>
  </div>
</template>
