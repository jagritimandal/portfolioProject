<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  skills: { type: Array, required: true },
})

const selectedIndex = ref(0)
const universeTilt = ref({ '--universe-rotate-x': '0deg', '--universe-rotate-y': '0deg' })
const nodePositions = [
  { left: '12%', top: '23%' },
  { left: '48%', top: '15%' },
  { left: '84%', top: '26%' },
  { left: '85%', top: '65%' },
  { left: '54%', top: '80%' },
  { left: '17%', top: '70%' },
  { left: '12%', top: '44%' },
]

const activeSkill = computed(() => props.skills[selectedIndex.value] || props.skills[0])

function toolsFor(skill) {
  if (Array.isArray(skill.items)) return skill.items
  return String(skill.items || '').split(' · ').map((item) => item.trim()).filter(Boolean)
}

function descriptionFor(skill) {
  if (skill.description) return skill.description
  const descriptions = {
    'Backend Development': 'Server-side applications, APIs, and authentication.',
    'Frontend Development': 'Web interface development with modern frontend technologies.',
    'Database Management': 'Relational and document database technologies.',
    Programming: 'Programming languages used across application development.',
    'AI & Machine Learning': 'Machine learning, deep learning, language models, and computer vision.',
    'Cloud & DevOps': 'Cloud infrastructure, delivery automation, and developer tooling.',
    'Tools & Design': 'Tools used for development, API work, interface design, and data grids.',
  }
  return descriptions[skill.title] || 'Tools and topics in my current development practice.'
}

function tiltUniverse(event) {
  if (event.pointerType !== 'mouse') return
  const bounds = event.currentTarget.getBoundingClientRect()
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5
  universeTilt.value = {
    '--universe-rotate-x': `${vertical * -7}deg`,
    '--universe-rotate-y': `${horizontal * 9}deg`,
  }
}

function resetUniverseTilt() {
  universeTilt.value = { '--universe-rotate-x': '0deg', '--universe-rotate-y': '0deg' }
}
</script>

<template>
  <div class="technology-universe">
    <div
      class="technology-universe__stage"
      :style="universeTilt"
      @pointermove="tiltUniverse"
      @pointerleave="resetUniverseTilt"
    >
      <div class="technology-universe__orbit technology-universe__orbit--wide" aria-hidden="true"></div>
      <div class="technology-universe__orbit technology-universe__orbit--tilted" aria-hidden="true"></div>
      <div class="technology-universe__core" aria-hidden="true">
        <span>JM</span><small>TECH<br />UNIVERSE</small>
      </div>

      <button
        v-for="(skill, index) in skills"
        :key="skill.title"
        class="technology-universe__node"
        :class="[`technology-universe__node--${index + 1}`, { 'is-active': selectedIndex === index }]"
        :style="nodePositions[index]"
        :aria-pressed="selectedIndex === index"
        :aria-label="`${skill.title}: ${toolsFor(skill).join(', ')}`"
        @click="selectedIndex = index"
      >
        <span class="technology-universe__planet"><i>{{ String(index + 1).padStart(2, '0') }}</i></span>
        <span class="technology-universe__label">{{ skill.title }}</span>
      </button>

      <p class="technology-universe__hint">SELECT A NODE TO EXPLORE</p>
    </div>

    <aside v-if="activeSkill" class="technology-universe__detail" aria-live="polite">
      <div class="technology-universe__detail-top"><span>SKILL CLUSTER / {{ String(selectedIndex + 1).padStart(2, '0') }}</span><span class="technology-universe__signal"><i></i> ACTIVE</span></div>
      <h3>{{ activeSkill.title }}</h3>
      <p class="technology-universe__description">{{ descriptionFor(activeSkill) }}</p>
      <div class="technology-universe__tools">
        <span v-for="tool in toolsFor(activeSkill)" :key="tool">{{ tool }}</span>
      </div>
      <p class="technology-universe__caption">A snapshot of tools and areas reflected in my current work and learning.</p>
    </aside>
  </div>
</template>

<style scoped>
.technology-universe { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(250px, .75fr); align-items: center; gap: 22px; }
.technology-universe__stage { position: relative; min-height: 450px; overflow: hidden; border: 1px solid rgba(225,229,255,.12); background: radial-gradient(ellipse at 50% 50%, rgba(255,114,182,.08), transparent 40%), linear-gradient(145deg, rgba(255,255,255,.025), rgba(255,255,255,.005)); perspective: 900px; transform: perspective(900px) rotateX(var(--universe-rotate-x)) rotateY(var(--universe-rotate-y)); transform-style: preserve-3d; transition: transform .24s ease-out; }
.technology-universe__stage::before, .technology-universe__stage::after { position: absolute; inset: 0; background-image: radial-gradient(rgba(226,232,255,.55) 1px, transparent 1.4px); background-size: 73px 67px; opacity: .18; content: ''; pointer-events: none; }
.technology-universe__stage::after { background-position: 31px 25px; background-size: 111px 97px; opacity: .1; }
.technology-universe__orbit { position: absolute; top: 50%; left: 50%; width: 74%; height: 50%; border: 1px solid rgba(255,114,182,.22); border-radius: 50%; transform: translate(-50%,-50%) rotate(-23deg) translateZ(-10px); box-shadow: 0 0 30px rgba(255,114,182,.035); }
.technology-universe__orbit--tilted { width: 83%; height: 34%; border-color: rgba(216,171,255,.25); transform: translate(-50%,-50%) rotate(28deg) translateZ(-20px); }
.technology-universe__core { position: absolute; top: 50%; left: 50%; z-index: 2; display: grid; width: 112px; height: 112px; place-content: center; gap: 8px; border: 1px solid rgba(255,114,182,.52); border-radius: 50%; color: #e8faf6; background: radial-gradient(circle at 35% 28%, rgba(255,114,182,.18), rgba(13,16,24,.96) 70%); box-shadow: 0 0 35px rgba(255,114,182,.13), inset 0 0 24px rgba(255,114,182,.08); text-align: center; transform: translate(-50%,-50%) translateZ(38px); }
.technology-universe__core span { color: #ff72b6; font: 14px 'DM Mono', monospace; }
.technology-universe__core small { color: #a4a8b6; font: 7px/1.5 'DM Mono', monospace; letter-spacing: .15em; }
.technology-universe__node { position: absolute; z-index: 3; display: grid; justify-items: center; gap: 8px; min-width: 95px; padding: 8px; border: 0; color: #c8cbd5; background: transparent; cursor: pointer; transform: translate(-50%,-50%) translateZ(12px); transition: color .2s ease, transform .25s ease; transform-style: preserve-3d; }
.technology-universe__node:hover, .technology-universe__node.is-active { color: #fff; transform: translate(-50%,-50%) translateZ(35px) scale(1.06); }
.technology-universe__planet { position: relative; display: grid; width: 59px; height: 59px; place-items: center; border: 1px solid rgba(255,114,182,.4); border-radius: 42% 58% 51% 49%; background: radial-gradient(circle at 32% 25%, rgba(255,114,182,.34), rgba(32,47,53,.72) 29%, rgba(13,16,24,.97) 75%); box-shadow: inset -8px -8px 19px rgba(0,0,0,.48), 0 0 20px rgba(255,114,182,.13); transform: rotate(-12deg) translateZ(8px); transition: border-color .2s ease, box-shadow .2s ease, border-radius .25s ease; }
.technology-universe__planet::after { position: absolute; inset: -6px; border: 1px solid rgba(255,114,182,.18); border-radius: 50%; content: ''; transform: rotateX(67deg) rotate(-15deg); }
.technology-universe__planet i { color: #d9fff7; font: 9px 'DM Mono', monospace; font-style: normal; transform: rotate(12deg); }
.technology-universe__node--2 .technology-universe__planet { border-color: rgba(216,171,255,.54); background: radial-gradient(circle at 32% 25%, rgba(216,171,255,.38), rgba(50,39,69,.72) 29%, rgba(13,16,24,.97) 75%); }
.technology-universe__node--3 .technology-universe__planet { width: 51px; height: 51px; border-color: rgba(255,201,139,.48); background: radial-gradient(circle at 32% 25%, rgba(255,201,139,.35), rgba(58,47,34,.7) 29%, rgba(13,16,24,.97) 75%); }
.technology-universe__node--4 .technology-universe__planet { width: 64px; height: 64px; border-color: rgba(255,114,182,.35); border-radius: 50%; }
.technology-universe__node.is-active .technology-universe__planet { border-color: #ff72b6; border-radius: 50%; box-shadow: inset -8px -8px 19px rgba(0,0,0,.35), 0 0 27px rgba(255,114,182,.3); }
.technology-universe__label { max-width: 155px; padding: 6px 9px; border: 1px solid rgba(225,229,255,.12); background: rgba(10,11,18,.78); font-size: 11px; line-height: 1.35; text-align: center; white-space: normal; }
.technology-universe__node.is-active .technology-universe__label { border-color: rgba(255,114,182,.45); color: #ff72b6; }
.technology-universe__hint { position: absolute; right: 16px; bottom: 12px; z-index: 3; margin: 0; color: #777d8c; font: 9px 'DM Mono', monospace; letter-spacing: .12em; }
.technology-universe__detail { min-height: 265px; padding: 24px; border: 1px solid rgba(225,229,255,.13); background: linear-gradient(145deg, rgba(22,25,36,.95), rgba(13,15,23,.95)); box-shadow: 0 20px 45px rgba(0,0,0,.16); }
.technology-universe__detail-top { display: flex; justify-content: space-between; gap: 12px; color: #777d8c; font: 9px 'DM Mono', monospace; letter-spacing: .08em; }
.technology-universe__signal { display: flex; align-items: center; gap: 6px; color: #ff72b6; }
.technology-universe__signal i { width: 5px; height: 5px; border-radius: 50%; background: #ff72b6; box-shadow: 0 0 8px #ff72b6; }
.technology-universe__detail h3 { margin: 38px 0 10px; color: #eff1f7; font-size: 25px; font-weight: 500; letter-spacing: -.05em; }
.technology-universe__description, .technology-universe__caption { color: #a4a8b6; font-size: 12px; line-height: 1.75; }
.technology-universe__tools { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0; }
.technology-universe__tools span { padding: 8px 10px; border: 1px solid rgba(255,114,182,.2); color: #dce7e7; background: rgba(255,114,182,.04); font: 10px 'DM Mono', monospace; }
.technology-universe__caption { margin: 20px 0 0; color: #777d8c; font-size: 10px; }
.technology-universe__node:focus-visible { outline: 2px solid #ff72b6; outline-offset: 4px; }
:global(html[data-theme='nebula'] .technology-universe__stage) { border-color: rgba(255,152,127,.2); background: radial-gradient(ellipse at 50% 50%, rgba(245,196,108,.08), transparent 42%), linear-gradient(145deg, rgba(20,25,48,.76), rgba(11,15,31,.7)); }
:global(html[data-theme='nebula'] .technology-universe__stage::before), :global(html[data-theme='nebula'] .technology-universe__stage::after) { opacity: .2; }
:global(html[data-theme='nebula'] .technology-universe__orbit) { border-color: rgba(245,196,108,.3); }
:global(html[data-theme='nebula'] .technology-universe__orbit--tilted) { border-color: rgba(255,152,127,.35); }
:global(html[data-theme='nebula'] .technology-universe__core) { color: #edf0ff; background: radial-gradient(circle at 35% 28%, rgba(245,196,108,.2), rgba(17,22,42,.97) 70%); }
:global(html[data-theme='nebula'] .technology-universe__core span) { color: #f5c46c; }
:global(html[data-theme='nebula'] .technology-universe__core small), :global(html[data-theme='nebula'] .technology-universe__node) { color: #b5bad0; }
:global(html[data-theme='nebula'] .technology-universe__label) { border-color: rgba(185,196,255,.18); color: #edf0ff; background: rgba(12,16,34,.82); }
:global(html[data-theme='nebula'] .technology-universe__detail) { border-color: rgba(255,152,127,.2); background: linear-gradient(145deg, #141930, #0b0f1f); }
:global(html[data-theme='nebula'] .technology-universe__detail h3) { color: #edf0ff; }
:global(html[data-theme='nebula'] .technology-universe__description), :global(html[data-theme='nebula'] .technology-universe__caption), :global(html[data-theme='nebula'] .technology-universe__detail-top) { color: #b5bad0; }
:global(html[data-theme='nebula'] .technology-universe__tools span) { border-color: rgba(245,196,108,.22); color: #edf0ff; background: rgba(245,196,108,.055); }
:global(html[data-theme='light'] .technology-universe__stage) { border-color: var(--line); background: radial-gradient(ellipse at 50% 50%, rgba(155,62,131,.1), transparent 42%), linear-gradient(145deg, #f5eefa, #fff); }
:global(html[data-theme='light'] .technology-universe__stage::before), :global(html[data-theme='light'] .technology-universe__stage::after) { opacity: .14; }
:global(html[data-theme='light'] .technology-universe__orbit), :global(html[data-theme='light'] .technology-universe__orbit--tilted) { border-color: rgba(112,75,162,.25); }
:global(html[data-theme='light'] .technology-universe__core) { color: var(--ink); background: radial-gradient(circle at 35% 28%, rgba(155,62,131,.2), #fff 72%); }
:global(html[data-theme='light'] .technology-universe__core span), :global(html[data-theme='light'] .technology-universe__node.is-active .technology-universe__label) { color: var(--mint); }
:global(html[data-theme='light'] .technology-universe__core small), :global(html[data-theme='light'] .technology-universe__node) { color: var(--muted); }
:global(html[data-theme='light'] .technology-universe__label) { border-color: var(--line); color: var(--ink); background: rgba(255,255,255,.9); }
:global(html[data-theme='light'] .technology-universe__detail) { border-color: var(--line); background: linear-gradient(145deg, #fff, #f7eff9); }
:global(html[data-theme='light'] .technology-universe__detail h3) { color: var(--ink); }
:global(html[data-theme='light'] .technology-universe__description), :global(html[data-theme='light'] .technology-universe__caption), :global(html[data-theme='light'] .technology-universe__detail-top) { color: var(--muted); }
:global(html[data-theme='light'] .technology-universe__tools span) { border-color: rgba(155,62,131,.2); color: var(--ink); background: rgba(155,62,131,.045); }
@media (max-width: 800px) { .technology-universe { grid-template-columns: 1fr; } .technology-universe__stage { min-height: 410px; } .technology-universe__detail { min-height: 0; } .technology-universe__detail h3 { margin-top: 22px; } }
@media (max-width: 600px) { .technology-universe { gap: 10px; } .technology-universe__stage { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; min-height: 0; padding: 12px; perspective: none; transform: none; } .technology-universe__orbit { display: none; } .technology-universe__core { position: relative; top: auto; left: auto; grid-column: 1 / -1; width: auto; height: 56px; border-radius: 4px; gap: 0; transform: none; } .technology-universe__core small { display: none; } .technology-universe__node { position: relative; top: auto !important; left: auto !important; display: flex; justify-content: flex-start; min-width: 0; gap: 10px; padding: 8px; border: 1px solid rgba(225,229,255,.1); transform: none; } .technology-universe__node:hover, .technology-universe__node.is-active { transform: translateY(-2px); } .technology-universe__planet, .technology-universe__node--3 .technology-universe__planet, .technology-universe__node--4 .technology-universe__planet { flex: 0 0 auto; width: 37px; height: 37px; } .technology-universe__planet::after { inset: -3px; } .technology-universe__label { max-width: none; padding: 0; border: 0; background: transparent; font-size: 11px; white-space: normal; text-align: left; } .technology-universe__hint { position: relative; right: auto; bottom: auto; grid-column: 1 / -1; padding: 5px 3px 0; } .technology-universe__detail { padding: 17px; } .technology-universe__detail h3 { margin-top: 21px; } .technology-universe__description { font-size: 13px; } .technology-universe__tools span { font-size: 11px; } }
@media (prefers-reduced-motion: reduce) { .technology-universe__stage, .technology-universe__node, .technology-universe__planet { transition: none; } }
</style>
