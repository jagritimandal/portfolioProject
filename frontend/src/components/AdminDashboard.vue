<script setup>
import { computed, onMounted, ref } from 'vue'

const tokenKey = 'portfolio:admin-token'
const token = ref(sessionStorage.getItem(tokenKey) || '')
const authenticated = ref(false)
const busy = ref(false)
const errorMessage = ref('')
const notice = ref('')
const activeTab = ref('overview')
const activeContent = ref('projects')
const contentText = ref('')
const visitorTotals = ref({ uniqueVisitors: 0, countedVisits: 0 })
const submissions = ref({ contact: [], meetings: [] })
const roles = ref([])
const permissions = ref([])
const menuItems = ref([])
const editingRoleId = ref(null)
const editingMenuId = ref(null)
const roleForm = ref({ name: '', description: '', permissionCodes: [] })
const menuForm = ref({ menuKey: '', label: '', href: '', menuGroup: 'primary', roleId: '', sortOrder: 10, isActive: true })

const contentTabs = [
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'resume', label: 'Resume' },
]

const totalInquiries = computed(() => submissions.value.contact.length + submissions.value.meetings.length)

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token.value}`,
      ...options.headers,
    },
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`)
  return result
}

async function loadDashboardData() {
  const [counts, contact, meetings] = await Promise.all([
    fetch('/api/visits/count').then(async (response) => {
      if (!response.ok) throw new Error('Could not load visitor totals.')
      return response.json()
    }),
    apiRequest('/api/admin/submissions/contact'),
    apiRequest('/api/admin/submissions/meetings'),
  ])
  visitorTotals.value = counts
  submissions.value = { contact, meetings }
}

async function refreshDashboardData() {
  errorMessage.value = ''
  try {
    await loadDashboardData()
  } catch (error) {
    errorMessage.value = error.message
  }
}

async function loadAccessData() {
  errorMessage.value = ''
  try {
    const [menuData, roleData, permissionData] = await Promise.all([
      apiRequest('/api/admin/menus'),
      apiRequest('/api/admin/roles'),
      apiRequest('/api/admin/roles/permissions'),
    ])
    menuItems.value = menuData
    roles.value = roleData
    permissions.value = permissionData
    if (!menuForm.value.roleId && roles.value.length) {
      menuForm.value.roleId = String(roles.value.find((item) => item.name === 'visitor')?.id || roles.value[0].id)
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}

function resetRoleForm() {
  editingRoleId.value = null
  roleForm.value = { name: '', description: '', permissionCodes: [] }
}

function editRole(item) {
  editingRoleId.value = item.id
  roleForm.value = { name: item.name, description: item.description, permissionCodes: [...item.permissionCodes] }
  activeTab.value = 'roles'
}

async function saveRole() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const editing = editingRoleId.value !== null
    await apiRequest(editing ? `/api/admin/roles/${editingRoleId.value}/update` : '/api/admin/roles', {
      method: 'POST',
      body: JSON.stringify(roleForm.value),
    })
    notice.value = editing ? 'Role updated.' : 'Role created.'
    resetRoleForm()
    await loadAccessData()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

async function removeRole(item) {
  if (['visitor', 'owner'].includes(item.name)) return
  if (!window.confirm(`Delete the “${item.name}” role?`)) return
  errorMessage.value = ''
  try {
    await apiRequest(`/api/admin/roles/${item.id}/delete`, { method: 'POST' })
    notice.value = 'Role deleted.'
    await loadAccessData()
  } catch (error) {
    errorMessage.value = error.message
  }
}

function resetMenuForm() {
  editingMenuId.value = null
  menuForm.value = { menuKey: '', label: '', href: '', menuGroup: 'primary', roleId: String(roles.value.find((item) => item.name === 'visitor')?.id || ''), sortOrder: 10, isActive: true }
}

function editMenu(item) {
  editingMenuId.value = item.id
  menuForm.value = {
    menuKey: item.menuKey,
    label: item.label,
    href: item.href,
    menuGroup: item.menuGroup,
    roleId: String(item.roleId),
    sortOrder: item.sortOrder,
    isActive: Boolean(item.isActive),
  }
  activeTab.value = 'menus'
}

async function saveMenu() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const editing = editingMenuId.value !== null
    await apiRequest(editing ? `/api/admin/menus/${editingMenuId.value}/update` : '/api/admin/menus', {
      method: 'POST',
      body: JSON.stringify({ ...menuForm.value, roleId: Number(menuForm.value.roleId), sortOrder: Number(menuForm.value.sortOrder) }),
    })
    notice.value = editing ? 'Menu item updated.' : 'Menu item created.'
    resetMenuForm()
    await loadAccessData()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

async function removeMenu(item) {
  if (!window.confirm(`Delete the “${item.label}” menu item?`)) return
  errorMessage.value = ''
  try {
    await apiRequest(`/api/admin/menus/${item.id}/delete`, { method: 'POST' })
    notice.value = 'Menu item deleted.'
    await loadAccessData()
  } catch (error) {
    errorMessage.value = error.message
  }
}

async function loadContent(type = activeContent.value) {
  errorMessage.value = ''
  try {
    const data = await apiRequest(`/api/admin/content/${type}`)
    contentText.value = JSON.stringify(data, null, 2)
  } catch (error) {
    errorMessage.value = error.message
  }
}

async function signIn() {
  busy.value = true
  errorMessage.value = ''
  try {
    await apiRequest('/api/admin/session')
    sessionStorage.setItem(tokenKey, token.value)
    authenticated.value = true
    await Promise.all([loadDashboardData(), loadContent()])
  } catch (error) {
    authenticated.value = false
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

async function saveContent() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const data = JSON.parse(contentText.value)
    const result = await apiRequest(`/api/admin/content/${activeContent.value}`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    contentText.value = JSON.stringify(result.data, null, 2)
    notice.value = `${contentTabs.find((item) => item.id === activeContent.value)?.label} saved.`
  } catch (error) {
    errorMessage.value = error instanceof SyntaxError ? 'The editor contains invalid JSON.' : error.message
  } finally {
    busy.value = false
  }
}

function signOut() {
  sessionStorage.removeItem(tokenKey)
  token.value = ''
  authenticated.value = false
  activeTab.value = 'overview'
  errorMessage.value = ''
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? value : date.toLocaleString()
}

onMounted(async () => {
  if (!token.value) return
  try {
    await apiRequest('/api/admin/session')
    authenticated.value = true
    await Promise.all([loadDashboardData(), loadContent()])
  } catch {
    signOut()
  }
})
</script>

<template>
  <main class="admin-page">
    <section v-if="!authenticated" class="admin-login">
      <a class="admin-back" href="/">← Back to portfolio</a>
      <div class="admin-login__card">
        <p class="admin-kicker">JAGRITI MANDAL / PRIVATE AREA</p>
        <h1>Owner sign in<span>.</span></h1>
        <p class="admin-muted">Use the owner API token from your backend environment.</p>
        <form @submit.prevent="signIn">
          <label for="owner-token">Owner API token</label>
          <input id="owner-token" v-model="token" type="password" autocomplete="current-password" required />
          <button class="admin-button admin-button--primary" type="submit" :disabled="busy">
            {{ busy ? 'Checking access…' : 'Open dashboard' }}
          </button>
        </form>
        <p v-if="errorMessage" class="admin-message admin-message--error" role="alert">{{ errorMessage }}</p>
      </div>
    </section>

    <template v-else>
      <header class="admin-header">
        <a class="admin-brand" href="/"><span>JM</span> PORTFOLIO CONTROL</a>
        <div class="admin-header__right"><span class="admin-role"><i></i> OWNER ACCESS</span><button class="admin-quiet-button" @click="signOut">Sign out</button></div>
      </header>

      <div class="admin-layout">
        <aside class="admin-sidebar">
          <p class="admin-kicker">WORKSPACE</p>
          <button :class="{ 'is-active': activeTab === 'overview' }" @click="activeTab = 'overview'">Overview</button>
          <button :class="{ 'is-active': activeTab === 'content' }" @click="activeTab = 'content'; loadContent()">Portfolio content</button>
          <button :class="{ 'is-active': activeTab === 'menus' }" @click="activeTab = 'menus'; loadAccessData()">Menus</button>
          <button :class="{ 'is-active': activeTab === 'roles' }" @click="activeTab = 'roles'; loadAccessData()">Roles</button>
          <button :class="{ 'is-active': activeTab === 'inquiries' }" @click="activeTab = 'inquiries'">Inquiries <span>{{ totalInquiries }}</span></button>
          <a href="/" class="admin-sidebar__public">View public site ↗</a>
        </aside>

        <section class="admin-main">
          <div class="admin-title-row">
            <div>
              <p class="admin-kicker">OWNER DASHBOARD</p>
              <h1>{{ ({ overview: 'Overview', content: 'Portfolio content', menus: 'Menu management', roles: 'Role management', inquiries: 'Inquiries' })[activeTab] }}<span>.</span></h1>
            </div>
            <button class="admin-button" :disabled="busy" @click="refreshDashboardData">Refresh data</button>
          </div>

          <p v-if="errorMessage" class="admin-message admin-message--error" role="alert">{{ errorMessage }}</p>
          <p v-if="notice" class="admin-message admin-message--success" role="status">{{ notice }}</p>

          <template v-if="activeTab === 'overview'">
            <div class="admin-stat-grid">
              <article class="admin-stat-card"><span>ALL-TIME UNIQUE VISITORS</span><strong>{{ visitorTotals.uniqueVisitors }}</strong><small>Distinct browser IDs recorded</small></article>
              <article class="admin-stat-card"><span>30-DAY WINDOW VISITS</span><strong>{{ visitorTotals.countedVisits }}</strong><small>Repeat visits count after 30 days</small></article>
              <article class="admin-stat-card"><span>CONTACT INQUIRIES</span><strong>{{ submissions.contact.length }}</strong><small>Private to owner role</small></article>
              <article class="admin-stat-card"><span>MEETING REQUESTS</span><strong>{{ submissions.meetings.length }}</strong><small>Private to owner role</small></article>
            </div>
            <div class="admin-panel admin-panel--note">
              <p class="admin-kicker">QUICK NOTE</p>
              <p>Content edits are saved directly to MySQL. Keep a copy of important changes before replacing a section.</p>
            </div>
          </template>

          <section v-else-if="activeTab === 'content'" class="admin-panel">
            <div class="admin-content-tabs" role="tablist" aria-label="Portfolio content sections">
              <button v-for="item in contentTabs" :key="item.id" :class="{ 'is-active': activeContent === item.id }" @click="activeContent = item.id; notice = ''; loadContent(item.id)">{{ item.label }}</button>
            </div>
            <div class="admin-editor-heading"><div><h2>{{ contentTabs.find((item) => item.id === activeContent)?.label }}</h2><p>Replace this section's data using valid JSON.</p></div><button class="admin-button admin-button--primary" :disabled="busy" @click="saveContent">Save changes</button></div>
            <label class="sr-only" for="content-json">Content JSON editor</label>
            <textarea id="content-json" v-model="contentText" spellcheck="false" rows="20"></textarea>
          </section>

          <section v-else-if="activeTab === 'menus'" class="admin-panel">
            <div class="admin-editor-heading"><div><h2>{{ editingMenuId ? 'Edit menu item' : 'Add a menu item' }}</h2><p>Assign a role and place the link in a menu group.</p></div><button v-if="editingMenuId" class="admin-button" @click="resetMenuForm">Cancel edit</button></div>
            <form class="admin-crud-form" @submit.prevent="saveMenu">
              <label>Key<input v-model="menuForm.menuKey" pattern="[a-z0-9]+([.-][a-z0-9]+)*" maxlength="64" placeholder="primary.projects" required /></label>
              <label>Label<input v-model="menuForm.label" maxlength="100" required /></label>
              <label>Link<input v-model="menuForm.href" maxlength="255" placeholder="#projects or /admin" required /></label>
              <label>Menu group<select v-model="menuForm.menuGroup"><option value="primary">Primary</option><option value="footer">Footer</option><option value="admin">Admin</option></select></label>
              <label>Role<select v-model="menuForm.roleId" required><option v-for="role in roles" :key="role.id" :value="String(role.id)">{{ role.name }}</option></select></label>
              <label>Order<input v-model="menuForm.sortOrder" type="number" min="0" max="65535" required /></label>
              <label class="admin-checkbox"><input v-model="menuForm.isActive" type="checkbox" /> Active</label>
              <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Saving…' : editingMenuId ? 'Save menu item' : 'Create menu item' }}</button>
            </form>
            <div class="admin-table-wrap">
              <table class="admin-table"><thead><tr><th>Label</th><th>Group</th><th>Role</th><th>Link</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody><tr v-for="item in menuItems" :key="item.id"><td>{{ item.label }}<small>{{ item.menuKey }}</small></td><td>{{ item.menuGroup }}</td><td>{{ item.roleName }}</td><td class="admin-table__link">{{ item.href }}</td><td>{{ item.sortOrder }}</td><td>{{ item.isActive ? 'Active' : 'Hidden' }}</td><td class="admin-row-actions"><button @click="editMenu(item)">Edit</button><button @click="removeMenu(item)">Delete</button></td></tr></tbody>
              </table>
              <p v-if="!menuItems.length" class="admin-empty">No menu items yet.</p>
            </div>
          </section>

          <section v-else-if="activeTab === 'roles'" class="admin-panel">
            <div class="admin-editor-heading"><div><h2>{{ editingRoleId ? 'Edit role' : 'Add a role' }}</h2><p>Choose which API permissions this role receives.</p></div><button v-if="editingRoleId" class="admin-button" @click="resetRoleForm">Cancel edit</button></div>
            <form class="admin-crud-form admin-role-form" @submit.prevent="saveRole">
              <label>Role name<input v-model="roleForm.name" pattern="[a-z][a-z0-9_-]{1,39}" maxlength="40" placeholder="editor" :disabled="['visitor', 'owner'].includes(roles.find((item) => item.id === editingRoleId)?.name)" required /></label>
              <label>Description<input v-model="roleForm.description" maxlength="255" required /></label>
              <fieldset><legend>Permissions</legend><label v-for="permission in permissions" :key="permission.code" class="admin-permission"><input v-model="roleForm.permissionCodes" type="checkbox" :value="permission.code" /><span><strong>{{ permission.code }}</strong><small>{{ permission.description }}</small></span></label></fieldset>
              <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Saving…' : editingRoleId ? 'Save role' : 'Create role' }}</button>
            </form>
            <div class="admin-table-wrap">
              <table class="admin-table"><thead><tr><th>Role</th><th>Description</th><th>Permissions</th><th>Actions</th></tr></thead>
                <tbody><tr v-for="role in roles" :key="role.id"><td>{{ role.name }}<small>ID {{ role.id }}{{ ['visitor', 'owner'].includes(role.name) ? ' · built in' : '' }}</small></td><td>{{ role.description }}</td><td class="admin-table__permissions">{{ role.permissionCodes.join(', ') || 'None' }}</td><td class="admin-row-actions"><button @click="editRole(role)">Edit</button><button :disabled="['visitor', 'owner'].includes(role.name)" @click="removeRole(role)">Delete</button></td></tr></tbody>
              </table>
            </div>
          </section>

          <section v-else-if="activeTab === 'inquiries'" class="admin-inquiry-columns">
            <div class="admin-panel">
              <div class="admin-panel__heading"><h2>Contact inquiries</h2><span>{{ submissions.contact.length }}</span></div>
              <article v-for="item in submissions.contact" :key="item.id" class="admin-inquiry-card">
                <div><h3>{{ item.name }}</h3><time>{{ formatDate(item.createdAt) }}</time></div>
                <a :href="`mailto:${item.email}`">{{ item.email }}</a>
                <p>{{ item.message }}</p>
              </article>
              <p v-if="!submissions.contact.length" class="admin-empty">No contact inquiries yet.</p>
            </div>
            <div class="admin-panel">
              <div class="admin-panel__heading"><h2>Meeting requests</h2><span>{{ submissions.meetings.length }}</span></div>
              <article v-for="item in submissions.meetings" :key="item.id" class="admin-inquiry-card">
                <div><h3>{{ item.name }}</h3><time>{{ formatDate(item.createdAt) }}</time></div>
                <a :href="`mailto:${item.email}`">{{ item.email }}</a>
                <p><strong>Preferred times:</strong> {{ typeof item.preferredTimes === 'string' ? item.preferredTimes : JSON.stringify(item.preferredTimes) }}</p>
                <p v-if="item.message">{{ item.message }}</p>
              </article>
              <p v-if="!submissions.meetings.length" class="admin-empty">No meeting requests yet.</p>
            </div>
          </section>
        </section>
      </div>
    </template>
  </main>
</template>

<style scoped>
.admin-page { min-height: 100vh; color: #eff1f7; background: #0a0b12; }
.admin-login { display: grid; min-height: 100vh; place-items: center; padding: 28px; }
.admin-back { position: absolute; top: 28px; left: 32px; color: #a4a8b6; font-size: 12px; }
.admin-login__card { width: min(440px, 100%); padding: 38px; border: 1px solid rgba(225,229,255,.14); background: #11131c; }
.admin-kicker { color: #9fe9dd; font: 9px 'DM Mono', monospace; letter-spacing: .13em; }
h1 { margin: 13px 0; font-size: clamp(32px, 5vw, 48px); font-weight: 500; letter-spacing: -.06em; }
h1 span { color: #9fe9dd; }
.admin-muted, .admin-editor-heading p { color: #a4a8b6; font-size: 12px; line-height: 1.7; }
.admin-login form { display: grid; gap: 12px; margin-top: 28px; }
.admin-login label { color: #c4c7d1; font-size: 11px; }
.admin-login input, textarea { width: 100%; border: 1px solid rgba(225,229,255,.18); border-radius: 0; padding: 12px; color: #eff1f7; background: #0b0c13; font: 12px 'DM Mono', monospace; }
.admin-button, .admin-quiet-button { min-height: 38px; padding: 0 14px; border: 1px solid rgba(225,229,255,.2); color: #e8eaf0; background: transparent; font-size: 11px; cursor: pointer; }
.admin-button:hover, .admin-quiet-button:hover { border-color: #9fe9dd; }
.admin-button:disabled { opacity: .55; cursor: wait; }
.admin-button--primary { border-color: #9fe9dd; color: #0a0b12; background: #9fe9dd; font-weight: 700; }
.admin-message { margin: 18px 0; padding: 11px 13px; font-size: 11px; }
.admin-message--error { border: 1px solid rgba(255,120,120,.35); color: #ffaaaa; background: rgba(255,80,80,.07); }
.admin-message--success { border: 1px solid rgba(159,233,221,.28); color: #9fe9dd; background: rgba(159,233,221,.06); }
.admin-header { display: flex; align-items: center; justify-content: space-between; height: 68px; padding: 0 28px; border-bottom: 1px solid rgba(225,229,255,.1); }
.admin-brand { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 800; letter-spacing: .1em; }
.admin-brand span { display: grid; width: 29px; height: 29px; place-items: center; border: 1px solid #9fe9dd; color: #9fe9dd; }
.admin-header__right { display: flex; align-items: center; gap: 20px; }
.admin-role { display: flex; align-items: center; gap: 8px; color: #a4a8b6; font: 9px 'DM Mono', monospace; letter-spacing: .08em; }
.admin-role i { width: 6px; height: 6px; border-radius: 50%; background: #9fe9dd; box-shadow: 0 0 10px #9fe9dd; }
.admin-layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 68px); }
.admin-sidebar { display: flex; flex-direction: column; gap: 7px; padding: 28px 16px; border-right: 1px solid rgba(225,229,255,.1); }
.admin-sidebar .admin-kicker { padding: 0 12px; }
.admin-sidebar button, .admin-sidebar__public { display: flex; align-items: center; justify-content: space-between; min-height: 40px; padding: 0 12px; border: 0; color: #a4a8b6; background: transparent; text-align: left; font: inherit; font-size: 11px; cursor: pointer; }
.admin-sidebar button:hover, .admin-sidebar button.is-active { color: #eff1f7; background: rgba(225,229,255,.07); }
.admin-sidebar button span { color: #9fe9dd; font: 10px 'DM Mono', monospace; }
.admin-sidebar__public { margin-top: auto; color: #9fe9dd; }
.admin-main { width: min(1200px, 100%); padding: 38px clamp(20px, 4vw, 54px); margin: 0 auto; }
.admin-title-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 28px; }
.admin-title-row h1 { margin-bottom: 0; }
.admin-stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.admin-stat-card, .admin-panel { border: 1px solid rgba(225,229,255,.12); background: linear-gradient(145deg, rgba(255,255,255,.035), rgba(255,255,255,.01)); }
.admin-stat-card { display: grid; min-height: 150px; align-content: space-between; padding: 18px; }
.admin-stat-card span { color: #a4a8b6; font: 8px 'DM Mono', monospace; letter-spacing: .08em; }
.admin-stat-card strong { font-size: 34px; font-weight: 500; letter-spacing: -.06em; }
.admin-stat-card small { color: #777d8c; font-size: 10px; }
.admin-panel { padding: 22px; }
.admin-panel--note { max-width: 580px; margin-top: 18px; }
.admin-panel--note p:last-child { max-width: 480px; margin-bottom: 0; color: #a4a8b6; font-size: 11px; line-height: 1.8; }
.admin-content-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding-bottom: 18px; border-bottom: 1px solid rgba(225,229,255,.1); }
.admin-content-tabs button { padding: 8px 11px; border: 1px solid transparent; color: #a4a8b6; background: transparent; font-size: 10px; cursor: pointer; }
.admin-content-tabs button.is-active { border-color: rgba(159,233,221,.35); color: #9fe9dd; background: rgba(159,233,221,.05); }
.admin-editor-heading, .admin-panel__heading { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin: 20px 0 14px; }
.admin-editor-heading h2, .admin-panel__heading h2 { margin: 0; font-size: 15px; font-weight: 500; }
.admin-editor-heading p { margin: 5px 0 0; font-size: 10px; }
textarea { min-height: 360px; resize: vertical; line-height: 1.7; }
.admin-inquiry-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 14px; }
.admin-panel__heading { margin-top: 0; }
.admin-panel__heading span { color: #9fe9dd; font: 10px 'DM Mono', monospace; }
.admin-inquiry-card { padding: 15px 0; border-top: 1px solid rgba(225,229,255,.1); }
.admin-inquiry-card > div { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.admin-inquiry-card h3 { margin: 0; font-size: 12px; font-weight: 600; }
.admin-inquiry-card time { color: #777d8c; font: 9px 'DM Mono', monospace; }
.admin-inquiry-card a { display: inline-block; margin-top: 6px; color: #9fe9dd; font-size: 10px; }
.admin-inquiry-card p, .admin-empty { color: #a4a8b6; font-size: 11px; line-height: 1.7; overflow-wrap: anywhere; }
.admin-empty { margin: 20px 0 4px; }
.admin-crud-form { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 12px; padding: 16px; margin-bottom: 24px; border: 1px solid rgba(225,229,255,.1); background: rgba(0,0,0,.13); }
.admin-crud-form > label { display: grid; gap: 7px; color: #a4a8b6; font-size: 10px; }
.admin-crud-form input:not([type="checkbox"]), .admin-crud-form select { width: 100%; min-width: 0; height: 38px; padding: 0 10px; border: 1px solid rgba(225,229,255,.16); border-radius: 0; color: #eff1f7; background: #0b0c13; font: 10px 'DM Mono', monospace; }
.admin-crud-form select option { color: #eff1f7; background: #11131c; }
.admin-crud-form .admin-checkbox { display: flex; align-items: center; gap: 8px; min-height: 38px; }
.admin-role-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.admin-role-form fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 12px; border: 1px solid rgba(225,229,255,.15); }
.admin-role-form legend { padding: 0 6px; color: #a4a8b6; font-size: 10px; }
.admin-permission { display: flex; align-items: flex-start; gap: 8px; color: #c5c8d2; }
.admin-permission input, .admin-checkbox input { accent-color: #9fe9dd; }
.admin-permission strong, .admin-permission small { display: block; }
.admin-permission strong { font: 9px 'DM Mono', monospace; }
.admin-permission small { margin-top: 3px; color: #777d8c; font-size: 9px; line-height: 1.4; }
.admin-table-wrap { max-width: 100%; overflow-x: auto; }
.admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 10px; }
.admin-table th { padding: 10px; border-bottom: 1px solid rgba(225,229,255,.14); color: #777d8c; font: 8px 'DM Mono', monospace; letter-spacing: .07em; text-transform: uppercase; white-space: nowrap; }
.admin-table td { max-width: 280px; padding: 12px 10px; border-bottom: 1px solid rgba(225,229,255,.08); color: #c5c8d2; vertical-align: top; }
.admin-table td small { display: block; margin-top: 4px; color: #777d8c; font: 8px 'DM Mono', monospace; }
.admin-table__link, .admin-table__permissions { overflow-wrap: anywhere; }
.admin-row-actions { white-space: nowrap; }
.admin-row-actions button { padding: 3px 6px; border: 0; color: #9fe9dd; background: none; font-size: 9px; cursor: pointer; }
.admin-row-actions button + button { color: #ffaaaa; }
.admin-row-actions button:disabled { opacity: .4; cursor: not-allowed; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; clip-path: inset(50%); border: 0; }
@media (max-width: 900px) { .admin-layout { grid-template-columns: 175px minmax(0, 1fr); } .admin-stat-grid { grid-template-columns: repeat(2, 1fr); } .admin-inquiry-columns { grid-template-columns: 1fr; } }
@media (max-width: 620px) { .admin-header { padding: 0 16px; } .admin-role { display: none; } .admin-layout { display: block; } .admin-sidebar { flex-direction: row; gap: 3px; padding: 8px 12px; overflow-x: auto; border-right: 0; border-bottom: 1px solid rgba(225,229,255,.1); } .admin-sidebar .admin-kicker, .admin-sidebar__public { display: none; } .admin-sidebar button { flex: 0 0 auto; padding: 0 10px; font-size: 10px; } .admin-main { padding: 26px 16px; } .admin-title-row { align-items: end; } .admin-stat-grid { gap: 8px; } .admin-stat-card { min-height: 132px; padding: 13px; } .admin-stat-card span { font-size: 7px; } .admin-stat-card strong { font-size: 28px; } .admin-stat-card small { font-size: 9px; } .admin-panel { padding: 15px; } .admin-editor-heading { align-items: end; } .admin-crud-form, .admin-role-form { grid-template-columns: 1fr; } .admin-role-form fieldset { grid-template-columns: 1fr; } }
</style>
