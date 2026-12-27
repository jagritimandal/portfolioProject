<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ThemeToggle from './ThemeToggle.vue'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const googleButton = ref(null)
const identifier = ref('')
const password = ref('')
const signupMode = ref(false)
const confirmPassword = ref('')
const oldPassword = ref('')
const newPassword = ref('')
const showLoginPassword = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const authenticated = ref(false)
const mustChangePassword = ref(false)
const accountRole = ref('')
const accountEmail = ref('')
const accountPermissions = ref([])
const busy = ref(false)
const retryingSubmissionId = ref('')
const errorMessage = ref('')
const notice = ref('')
const activeTab = ref('overview')
const activeContent = ref('projects')
const contentDraft = ref(null)
const visitorTotals = ref({ uniqueVisitors: 0, countedVisits: 0 })
const submissions = ref({ contact: [], meetings: [] })
const roles = ref([])
const permissions = ref([])
const menuItems = ref([])
const users = ref([])
const securityRisks = ref([])
const securityIncidents = ref([])
const securityAudit = ref([])
const riskForm = ref({ title: '', description: '', asset: '', likelihood: 3, impact: 3, status: 'open', owner: '', treatment: '', reviewDueAt: '' })
const incidentForm = ref({ title: '', summary: '', severity: 'medium', status: 'open' })
const assignableRoles = ref([])
const editingRoleId = ref(null)
const editingMenuId = ref(null)
const roleForm = ref({ name: '', description: '', permissionCodes: [] })
const menuForm = ref({ menuKey: '', label: '', href: '', menuGroup: 'primary', roleId: '', sortOrder: 10, isActive: true })
const userForm = ref({ username: '', email: '', password: '', roleId: '' })

const contentTabs = [
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'resume', label: 'Resume' },
]

const contentCollections = new Set(['skills', 'experience', 'projects', 'services'])
const contentFieldDefinitions = {
  profile: [
    { key: 'fullName', label: 'Full name' }, { key: 'monogram', label: 'Monogram' },
    { key: 'pageTitle', label: 'SEO · Page title' }, { key: 'metaDescription', label: 'SEO · Description', multiline: true },
    { key: 'roleTitle', label: 'Role title' }, { key: 'heroEyebrow', label: 'Home · Eyebrow' },
    { key: 'heroTitle', label: 'Home · Main heading' }, { key: 'heroTitleAccent', label: 'Home · Heading accent' },
    { key: 'availabilityLabel', label: 'Home · Availability label' }, { key: 'availability', label: 'Home · Availability' },
    { key: 'heroSummary', label: 'Home · Summary', multiline: true },
    { key: 'heroExperienceLabel', label: 'Home · Experience link' }, { key: 'heroContactLabel', label: 'Home · Contact link' },
    { key: 'heroNote', label: 'Home · Note' }, { key: 'toolkitLabel', label: 'Home · Toolkit label' },
    { key: 'toolkitOne', label: 'Home · Toolkit item 1' }, { key: 'toolkitOneMeta', label: 'Home · Toolkit item 1 detail' },
    { key: 'toolkitTwo', label: 'Home · Toolkit item 2' }, { key: 'toolkitTwoMeta', label: 'Home · Toolkit item 2 detail' },
    { key: 'toolkitThree', label: 'Home · Toolkit item 3' }, { key: 'toolkitThreeMeta', label: 'Home · Toolkit item 3 detail' },
    { key: 'aboutEyebrow', label: 'About · Eyebrow' }, { key: 'aboutHeading', label: 'About · Main heading' },
    { key: 'aboutHeadingAccent', label: 'About · Heading accent' },
    { key: 'aboutParagraphOne', label: 'About · Paragraph 1', multiline: true },
    { key: 'aboutParagraphTwo', label: 'About · Paragraph 2', multiline: true },
    { key: 'educationLabel', label: 'About · Education label' }, { key: 'degree', label: 'About · Degree' },
    { key: 'institution', label: 'About · Institution' }, { key: 'academicResult', label: 'About · Result' },
    { key: 'skillsEyebrow', label: 'Skills · Eyebrow' }, { key: 'skillsHeading', label: 'Skills · Main heading' },
    { key: 'skillsHeadingAccent', label: 'Skills · Heading accent' },
    { key: 'skillsAside', label: 'Skills · Introduction', multiline: true },
    { key: 'skillsHint', label: 'Skills · Interaction hint' }, { key: 'skillsCaption', label: 'Skills · Caption' },
    { key: 'skillsFootnote', label: 'Skills · Footnote', multiline: true },
    { key: 'experienceEyebrow', label: 'Experience · Eyebrow' },
    { key: 'experienceHeading', label: 'Experience · Main heading' },
    { key: 'experienceHeadingAccent', label: 'Experience · Heading accent' },
    { key: 'experienceConsoleLabel', label: 'Experience · Console label' },
    { key: 'experienceFileLabel', label: 'Experience · File label' },
    { key: 'experienceFocus', label: 'Experience · Focus' }, { key: 'experienceStatus', label: 'Experience · Status' },
    { key: 'experienceSignal', label: 'Experience · Signal' }, { key: 'experienceRecordLabel', label: 'Experience · Record label' },
    { key: 'projectsEyebrow', label: 'Projects · Eyebrow' }, { key: 'projectsHeading', label: 'Projects · Main heading' },
    { key: 'projectsHeadingAccent', label: 'Projects · Heading accent' },
    { key: 'servicesEyebrow', label: 'Services · Eyebrow' }, { key: 'servicesHeading', label: 'Services · Main heading' },
    { key: 'servicesHeadingAccent', label: 'Services · Heading accent' },
    { key: 'contactEyebrow', label: 'Contact · Eyebrow' }, { key: 'contactHeading', label: 'Contact · Main heading' },
    { key: 'contactHeadingAccent', label: 'Contact · Heading accent' },
    { key: 'contactDescription', label: 'Contact · Description', multiline: true },
    { key: 'contactEmail', label: 'Contact · Email', inputType: 'email' },
    { key: 'linkedinUrl', label: 'Contact · LinkedIn URL', inputType: 'url' },
    { key: 'whatsappNumber', label: 'Contact · WhatsApp number (include country code)' },
    { key: 'contactActionLabel', label: 'Contact · Button label' },
    { key: 'resumeLabel', label: 'Resume · Button label' }, { key: 'footerRole', label: 'Footer · Role line' },
    { key: 'footerBackLabel', label: 'Footer · Home link' }, { key: 'visitorCountLabel', label: 'Footer · Visitor count label' },
  ],
  resume: [
    { key: 'title', label: 'Resume title' }, { key: 'url', label: 'Resume URL', inputType: 'url' },
    { key: 'fileName', label: 'File name' }, { key: 'description', label: 'Description', multiline: true },
  ],
  skills: [
    { key: 'title', label: 'Skill group' }, { key: 'items', label: 'Skills (separate with commas)', list: true },
    { key: 'description', label: 'Description', multiline: true },
  ],
  experience: [
    { key: 'role', label: 'Role' }, { key: 'date', label: 'Date' },
    { key: 'organization', label: 'Organization' }, { key: 'description', label: 'Description', multiline: true },
  ],
  projects: [
    { key: 'title', label: 'Project name' }, { key: 'slug', label: 'URL slug' },
    { key: 'description', label: 'Description', multiline: true },
    { key: 'technologies', label: 'Technologies (separate with commas)', list: true },
    { key: 'repositoryUrl', label: 'Repository URL', inputType: 'url' },
    { key: 'liveUrl', label: 'Live project URL', inputType: 'url' },
    { key: 'imageUrl', label: 'Image URL', inputType: 'url' },
  ],
  services: [
    { key: 'title', label: 'Service name' }, { key: 'description', label: 'Description', multiline: true },
    { key: 'features', label: 'Features (separate with commas)', list: true },
  ],
}

function contentField(key, value, type) {
  const known = contentFieldDefinitions[type]?.find((field) => field.key === key)
  if (known) return { ...known, type: known.list ? 'list' : known.multiline ? 'textarea' : known.inputType || 'text' }
  const fieldType = typeof value === 'boolean' ? 'boolean'
    : typeof value === 'number' ? 'number'
      : Array.isArray(value) && value.every((item) => typeof item === 'string') ? 'list'
        : value !== null && typeof value === 'object' ? 'json'
          : /description|summary|bio|details|content/i.test(key) ? 'textarea' : 'text'
  return { key, label: key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/^./, (char) => char.toUpperCase()), type: fieldType }
}

function fieldsForContent(values, type) {
  const keys = Object.keys(values || {}).filter((key) => key !== 'id')
  if (!keys.length) return contentFieldDefinitions[type].map((field) => contentField(field.key, '', type))
  const orderedKeys = [
    ...contentFieldDefinitions[type].map((field) => field.key).filter((key) => keys.includes(key)),
    ...keys.filter((key) => !contentFieldDefinitions[type].some((field) => field.key === key)),
  ]
  return orderedKeys.map((key) => contentField(key, values[key], type))
}

const isCollectionContent = computed(() => contentCollections.has(activeContent.value))
const contentObjectFields = computed(() => fieldsForContent(contentDraft.value || {}, activeContent.value))
const contentCollectionFields = computed(() => {
  const records = Array.isArray(contentDraft.value) ? contentDraft.value : []
  const values = Object.assign({}, ...records)
  return fieldsForContent(values, activeContent.value)
})

const totalInquiries = computed(() => submissions.value.contact.length + submissions.value.meetings.length)
const dashboardTabs = [
  { id: 'overview', label: 'Overview', permission: 'submissions:read' },
  { id: 'content', label: 'Portfolio content', permission: 'content:manage' },
  { id: 'menus', label: 'Menus', permission: 'menus:manage' },
  { id: 'roles', label: 'Roles', permission: 'roles:manage' },
  { id: 'users', label: 'Users', permission: 'users:manage' },
  { id: 'inquiries', label: 'Inquiries', permission: 'submissions:read' },
  { id: 'security', label: 'Security', permission: 'security:manage' },
]
const availableTabs = computed(() => dashboardTabs.filter((tab) => accountPermissions.value.includes(tab.permission)))
const activeTabLabel = computed(() => dashboardTabs.find((tab) => tab.id === activeTab.value)?.label || 'Access')

function can(permission) {
  return accountPermissions.value.includes(permission)
}

function toggleSignup() {
  signupMode.value = !signupMode.value
  errorMessage.value = ''
  notice.value = ''
  confirmPassword.value = ''
  password.value = ''
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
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

async function retryInquiryEmails(item, type) {
  retryingSubmissionId.value = item.id
  errorMessage.value = ''
  notice.value = ''
  try {
    await apiRequest(`/api/admin/submissions/${type}/${item.id}/retry-email`, { method: 'POST' })
    notice.value = 'Email delivery retried. Check the delivery status below.'
    await loadDashboardData()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    retryingSubmissionId.value = ''
  }
}

function emailStatusLabel(status) {
  return ({ sent: 'Sent', failed: 'Failed', skipped: 'Not configured', pending: 'Pending' })[status] || 'Unknown'
}

async function loadAccessData() {
  errorMessage.value = ''
  try {
    const requests = []
    if (can('menus:manage')) requests.push(apiRequest('/api/admin/menus').then((data) => { menuItems.value = data }))
    if (can('roles:manage')) {
      requests.push(apiRequest('/api/admin/roles').then((data) => { roles.value = data }))
      requests.push(apiRequest('/api/admin/roles/permissions').then((data) => { permissions.value = data }))
    }
    await Promise.all(requests)
    if (!menuForm.value.roleId && roles.value.length) {
      menuForm.value.roleId = String(roles.value.find((item) => item.name === 'visitor')?.id || roles.value[0].id)
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}

async function loadUserData() {
  errorMessage.value = ''
  try {
    const [userData, roleData] = await Promise.all([
      apiRequest('/api/admin/users'),
      apiRequest('/api/admin/users/assignable-roles'),
    ])
    users.value = userData
    assignableRoles.value = roleData
    if (!userForm.value.roleId && roleData.length) userForm.value.roleId = String(roleData[0].id)
  } catch (error) {
    errorMessage.value = error.message
  }
}

async function loadSecurityData() {
  errorMessage.value = ''
  try {
    const [riskData, incidentData, auditData] = await Promise.all([
      apiRequest('/api/admin/security/risks'),
      apiRequest('/api/admin/security/incidents'),
      apiRequest('/api/admin/security/audit'),
    ])
    securityRisks.value = riskData
    securityIncidents.value = incidentData
    securityAudit.value = auditData
  } catch (error) { errorMessage.value = error.message }
}

async function saveSecurityRisk() {
  busy.value = true
  try {
    await apiRequest('/api/admin/security/risks', { method: 'POST', body: JSON.stringify(riskForm.value) })
    riskForm.value = { title: '', description: '', asset: '', likelihood: 3, impact: 3, status: 'open', owner: '', treatment: '', reviewDueAt: '' }
    notice.value = 'Risk recorded and audit event created.'
    await loadSecurityData()
  } catch (error) { errorMessage.value = error.message } finally { busy.value = false }
}

async function saveSecurityIncident() {
  busy.value = true
  try {
    await apiRequest('/api/admin/security/incidents', { method: 'POST', body: JSON.stringify(incidentForm.value) })
    incidentForm.value = { title: '', summary: '', severity: 'medium', status: 'open' }
    notice.value = 'Incident recorded and audit event created.'
    await loadSecurityData()
  } catch (error) { errorMessage.value = error.message } finally { busy.value = false }
}

async function updateSecurityRecord(kind, item, status) {
  const route = kind === 'risk' ? 'risks' : 'incidents'
  const payload = kind === 'risk' ? { ...item, status } : { ...item, status }
  try {
    await apiRequest(`/api/admin/security/${route}/${item.id}/update`, { method: 'POST', body: JSON.stringify(payload) })
    notice.value = `${kind === 'risk' ? 'Risk' : 'Incident'} status updated.`
    await loadSecurityData()
  } catch (error) { errorMessage.value = error.message }
}

async function saveUser() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    const created = await apiRequest('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({ ...userForm.value, roleId: Number(userForm.value.roleId) }),
    })
    userForm.value = { username: '', email: '', password: '', roleId: String(assignableRoles.value[0]?.id || '') }
    notice.value = `Account created for ${created.username}. Share the temporary password securely; they must change it at first sign-in.`
    await loadUserData()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

async function loadActiveTabData() {
  if (activeTab.value === 'overview' || activeTab.value === 'inquiries') return loadDashboardData()
  if (activeTab.value === 'content') return loadContent()
  if (activeTab.value === 'menus' || activeTab.value === 'roles') return loadAccessData()
  if (activeTab.value === 'users') return loadUserData()
  if (activeTab.value === 'security') return loadSecurityData()
}

async function initializeWorkspace() {
  const queryTab = new URLSearchParams(window.location.search).get('tab')
  const stateTab = typeof window.history.state?.tab === 'string' ? window.history.state.tab : null
  const requestedTab = queryTab || stateTab
  const roleAllowedTab = availableTabs.value.find((tab) => tab.id === requestedTab)
  activeTab.value = roleAllowedTab?.id || availableTabs.value[0]?.id || 'no-access'
  window.history.replaceState({ tab: activeTab.value }, '', '/admin')
  if (activeTab.value !== 'no-access') await loadActiveTabData()
}

async function selectTab(tabId) {
  if (!availableTabs.value.some((tab) => tab.id === tabId)) return
  activeTab.value = tabId
  window.history.pushState({ tab: tabId }, '', '/admin')
  notice.value = ''
  await loadActiveTabData()
}

function syncAdminTabFromUrl() {
  if (authenticated.value && !mustChangePassword.value && accountRole.value !== 'visitor') {
    initializeWorkspace().catch((error) => { errorMessage.value = error.message })
  }
}

function normalizeAdminUrl() {
  const queryTab = new URLSearchParams(window.location.search).get('tab')
  const stateTab = typeof window.history.state?.tab === 'string' ? window.history.state.tab : null
  if (window.location.pathname !== '/admin' || window.location.search || window.location.hash) {
    window.history.replaceState({ tab: queryTab || stateTab }, '', '/admin')
  }
}

async function loadAccountSession() {
  const session = await apiRequest('/api/auth/session')
  accountRole.value = session.user?.role || ''
  accountEmail.value = session.user?.email || ''
  accountPermissions.value = session.user?.permissions || []
  mustChangePassword.value = session.mustChangePassword
  return session
}

function redirectVisitorToDashboard() {
  if (accountRole.value === 'visitor' && window.location.pathname !== '/visitor') {
    window.location.replace('/visitor')
    return true
  }
  return false
}

async function createVisitorAccount() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    if (password.value !== confirmPassword.value) throw new Error('The passwords do not match.')
    await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: identifier.value, password: password.value }),
    })
    signupMode.value = false
    confirmPassword.value = ''
    password.value = ''
    notice.value = 'Visitor account created. Sign in with your email and password.'
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busy.value = false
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
  contentDraft.value = null
  try {
    const data = await apiRequest(`/api/admin/content/${type}`)
    if (contentCollections.has(type)) {
      contentDraft.value = Array.isArray(data) ? data.map((item) => ({ ...item })) : []
    } else if (data && typeof data === 'object' && !Array.isArray(data)) {
      contentDraft.value = { ...data }
    } else {
      contentDraft.value = Object.fromEntries(contentFieldDefinitions[type].map((field) => [field.key, '']))
    }
  } catch (error) {
    errorMessage.value = error.message
  }
}

function addContentItem() {
  const item = { id: crypto.randomUUID() }
  for (const field of contentCollectionFields.value) {
    item[field.key] = field.type === 'list' ? [] : field.type === 'boolean' ? false : field.type === 'number' || field.type === 'json' ? null : ''
  }
  contentDraft.value.push(item)
}

function removeContentItem(index) {
  contentDraft.value.splice(index, 1)
}

function updateContentField(record, field, value) {
  if (field.type === 'list') {
    // Keep the raw text while editing so spaces between words are not trimmed on each keystroke.
    record[field.key] = value
  } else if (field.type === 'number') {
    record[field.key] = value === '' ? '' : Number(value)
  } else {
    record[field.key] = value
  }
}

function contentFieldValue(record, field) {
  const value = record?.[field.key]
  if (value === null || value === undefined) return ''
  if (field.type === 'list') return Array.isArray(value) ? value.join(', ') : String(value)
  if (field.type === 'json') return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return value
}

function serializeContentRecord(record, fields) {
  const result = { ...record }
  for (const field of fields) {
    const value = result[field.key]
    if (field.type === 'json' && typeof value === 'string') {
      result[field.key] = value.trim() ? JSON.parse(value) : null
    } else if (field.type === 'list' && typeof value === 'string') {
      result[field.key] = value.split(/[\n,]/).map((entry) => entry.trim()).filter(Boolean)
    } else if (field.type === 'number' && value === '') {
      result[field.key] = null
    }
  }
  return result
}

async function signIn() {
  busy.value = true
  errorMessage.value = ''
  try {
    const session = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: identifier.value, password: password.value }),
    })
    authenticated.value = true
    mustChangePassword.value = session.mustChangePassword
    await loadAccountSession()
    password.value = ''
    if (!mustChangePassword.value && !redirectVisitorToDashboard()) await initializeWorkspace()
  } catch (error) {
    authenticated.value = false
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

async function signInWithGoogle(credentialResponse) {
  if (!credentialResponse?.credential) {
    errorMessage.value = 'Google sign-in did not return a valid credential.'
    return
  }
  busy.value = true
  errorMessage.value = ''
  try {
    const session = await apiRequest('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential: credentialResponse.credential }),
    })
    authenticated.value = true
    mustChangePassword.value = session.mustChangePassword
    await loadAccountSession()
    if (!mustChangePassword.value && !redirectVisitorToDashboard()) await initializeWorkspace()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busy.value = false
  }
}

function initializeGoogleSignIn() {
  if (!googleClientId || !googleButton.value) return
  const renderButton = () => {
    if (!window.google?.accounts?.id || !googleButton.value) return
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: signInWithGoogle })
    window.google.accounts.id.renderButton(googleButton.value, {
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      width: Math.min(320, Math.floor(googleButton.value.clientWidth || 320)),
    })
  }
  if (window.google?.accounts?.id) {
    renderButton()
    return
  }
  const script = document.createElement('script')
  script.src = 'https://accounts.google.com/gsi/client'
  script.async = true
  script.defer = true
  script.onload = renderButton
  script.onerror = () => { errorMessage.value = 'Google sign-in could not be loaded.' }
  document.head.appendChild(script)
}

async function changePassword() {
  busy.value = true
  errorMessage.value = ''
  notice.value = ''
  try {
    await apiRequest('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword: oldPassword.value, newPassword: newPassword.value }),
    })
    mustChangePassword.value = false
    oldPassword.value = ''
    newPassword.value = ''
    notice.value = 'Password changed. Your dashboard is ready.'
    await loadAccountSession()
    await initializeWorkspace()
  } catch (error) {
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
    const data = isCollectionContent.value
      ? contentDraft.value.map((item) => serializeContentRecord(item, contentCollectionFields.value))
      : serializeContentRecord(contentDraft.value, contentObjectFields.value)
    const result = await apiRequest(`/api/admin/content/${activeContent.value}`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    contentDraft.value = isCollectionContent.value ? result.data.map((item) => ({ ...item })) : { ...result.data }
    notice.value = `${contentTabs.find((item) => item.id === activeContent.value)?.label} saved.`
  } catch (error) {
    errorMessage.value = error instanceof SyntaxError ? 'Check the JSON field format and try again.' : error.message
  } finally {
    busy.value = false
  }
}

async function signOut() {
  try { await apiRequest('/api/auth/logout', { method: 'POST' }) } catch {}
  authenticated.value = false
  mustChangePassword.value = false
  accountRole.value = ''
  accountEmail.value = ''
  accountPermissions.value = []
  activeTab.value = 'overview'
  password.value = ''
  oldPassword.value = ''
  newPassword.value = ''
  errorMessage.value = ''
  notice.value = ''
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? value : date.toLocaleString()
}

onMounted(async () => {
  normalizeAdminUrl()
  window.addEventListener('popstate', syncAdminTabFromUrl)
  try {
    await loadAccountSession()
    authenticated.value = true
    if (!mustChangePassword.value && !redirectVisitorToDashboard()) await initializeWorkspace()
  } catch {
    authenticated.value = false
  }
  if (!authenticated.value) initializeGoogleSignIn()
})

onBeforeUnmount(() => window.removeEventListener('popstate', syncAdminTabFromUrl))
</script>

<template>
  <main class="admin-page">
    <section v-if="!authenticated" class="admin-login">
      <header class="admin-login__header">
        <a class="admin-login__brand" href="/"><span>JM</span> JAGRITI MANDAL</a>
        <div class="admin-login__header-tools"><span class="admin-login__header-label">PORTFOLIO ADMIN</span><ThemeToggle /></div>
      </header>
      <a class="admin-back" href="/">← Back to portfolio</a>
      <aside class="admin-login__intro">
        <div class="admin-login__monogram">JM</div>
        <p class="admin-kicker">PORTFOLIO CONTROL / PRIVATE AREA</p>
        <h2>Make the next<br /><span>move deliberate.</span></h2>
        <p class="admin-login__copy">A focused workspace for keeping the work, the details, and the conversations in order.</p>
        <div class="admin-login__visual" aria-hidden="true">
          <div class="admin-login__orbit admin-login__orbit--outer"></div>
          <div class="admin-login__orbit admin-login__orbit--inner"></div>
          <div class="admin-login__core">JM</div>
          <span class="admin-login__node admin-login__node--one"></span>
          <span class="admin-login__node admin-login__node--two"></span>
        </div>
        <div class="admin-login__meta"><span>01 / TEAM WORKSPACE</span><span>CONTENT Â· ACCESS Â· INQUIRIES</span></div>
      </aside>
      <div class="admin-login__card">
        <div class="admin-login__card-top"><span class="admin-login__lock">JM</span><span class="admin-role"><i></i> SESSION PROTECTED</span></div>
        <p class="admin-kicker">JAGRITI MANDAL / PRIVATE AREA</p>
        <h1>{{ signupMode ? 'Create account' : 'Account sign in' }}<span>.</span></h1>
        <p class="admin-muted">{{ signupMode ? 'Create a visitor account with your email and password.' : 'Sign in with your visitor or team account.' }}</p>
        <form v-if="!signupMode" @submit.prevent="signIn">
          <label for="admin-identifier">Email or username</label>
          <div class="admin-token-field">
            <input id="admin-identifier" v-model="identifier" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" required />
          </div>
          <label for="admin-password">Password</label>
          <div class="admin-password-field">
            <input id="admin-password" v-model="password" :type="showLoginPassword ? 'text' : 'password'" autocomplete="current-password" required />
            <button type="button" class="admin-password-toggle" :aria-label="showLoginPassword ? 'Hide password' : 'Show password'" :aria-pressed="showLoginPassword" @click="showLoginPassword = !showLoginPassword">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path v-if="showLoginPassword" d="m4 4 16 16"/></svg>
            </button>
          </div>
          <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
        </form>
        <form v-else @submit.prevent="createVisitorAccount">
          <label for="signup-email">Gmail address</label>
          <input id="signup-email" v-model="identifier" type="email" autocomplete="email" required />
          <label for="signup-password">Password (12 characters minimum)</label>
          <input id="signup-password" v-model="password" type="password" autocomplete="new-password" minlength="12" maxlength="256" required />
          <label for="signup-confirm-password">Confirm password</label>
          <input id="signup-confirm-password" v-model="confirmPassword" type="password" autocomplete="new-password" minlength="12" maxlength="256" required />
          <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Creating account…' : 'Create visitor account' }}</button>
        </form>
        <template v-if="googleClientId">
          <div v-show="!signupMode" class="admin-login__divider"><span>OR</span></div>
          <div v-show="!signupMode" ref="googleButton" class="admin-login__google-button"></div>
        </template>
        <p v-else-if="!signupMode" class="admin-token-hint">Google sign-in needs a Client ID in the frontend and backend environment.</p>
        <div class="admin-login__account-request">
          <span>{{ signupMode ? 'Already have an account?' : 'Don’t have an account?' }}</span>
          <button type="button" class="admin-login__account-link" @click="toggleSignup">{{ signupMode ? 'Sign in' : 'Create one' }} <span aria-hidden="true">↗</span></button>
        </div>
        <p v-if="errorMessage" class="admin-message admin-message--error" role="alert">{{ errorMessage }}</p>
        <p v-if="notice" class="admin-message admin-message--success" role="status">{{ notice }}</p>
        <a class="admin-login__footer-link" href="/">Return to public portfolio <span>↗</span></a>
      </div>
      <footer class="admin-login__footer">
        <span>JAGRITI MANDAL <i>Â·</i> PRIVATE WORKSPACE</span>
        <span>CONTENT <i>Â·</i> ACCESS <i>Â·</i> INQUIRIES</span>
      </footer>
    </section>

    <section v-else-if="mustChangePassword" class="admin-login">
      <div class="admin-login__card">
        <p class="admin-kicker">ACCOUNT SECURITY</p>
        <h1>Change your password<span>.</span></h1>
        <p class="admin-muted">Set a new password of at least 8 characters before opening the dashboard.</p>
        <form @submit.prevent="changePassword">
          <label for="current-password">Current password</label>
          <div class="admin-password-field">
            <input id="current-password" v-model="oldPassword" :type="showCurrentPassword ? 'text' : 'password'" autocomplete="current-password" required />
            <button type="button" class="admin-password-toggle" :aria-label="showCurrentPassword ? 'Hide current password' : 'Show current password'" :aria-pressed="showCurrentPassword" @click="showCurrentPassword = !showCurrentPassword">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path v-if="showCurrentPassword" d="m4 4 16 16"/></svg>
            </button>
          </div>
          <label for="new-password">New password</label>
          <div class="admin-password-field">
            <input id="new-password" v-model="newPassword" :type="showNewPassword ? 'text' : 'password'" autocomplete="new-password" minlength="8" required />
            <button type="button" class="admin-password-toggle" :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'" :aria-pressed="showNewPassword" @click="showNewPassword = !showNewPassword">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path v-if="showNewPassword" d="m4 4 16 16"/></svg>
            </button>
          </div>
          <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Saving…' : 'Change password' }}</button>
        </form>
        <p v-if="errorMessage" class="admin-message admin-message--error" role="alert">{{ errorMessage }}</p>
        <button class="admin-quiet-button" type="button" @click="signOut">Sign out</button>
      </div>
    </section>

    <section v-else-if="authenticated && accountRole === 'visitor'" class="admin-login">
      <div class="admin-login__card">
        <p class="admin-kicker">PORTFOLIO ACCOUNT</p>
        <h1>You’re signed in<span>.</span></h1>
        <p class="admin-muted">Your visitor account is active for {{ accountEmail }}.</p>
        <a class="admin-button admin-button--primary admin-visitor-return" href="/">Go to portfolio</a>
        <button class="admin-quiet-button" type="button" @click="signOut">Sign out</button>
      </div>
    </section>

    <template v-else-if="authenticated">
      <header class="admin-header">
        <a class="admin-brand" href="/"><span>JM</span> PORTFOLIO CONTROL</a>
        <div class="admin-header__right"><span class="admin-role"><i></i> {{ accountRole.toUpperCase() }} ACCESS</span><ThemeToggle /><button class="admin-quiet-button" @click="signOut">Sign out</button></div>
      </header>

      <div class="admin-layout">
        <aside class="admin-sidebar">
          <p class="admin-kicker">WORKSPACE</p>
          <button v-for="tab in availableTabs" :key="tab.id" :class="{ 'is-active': activeTab === tab.id }" @click="selectTab(tab.id)">{{ tab.label }}<span v-if="tab.id === 'inquiries'">{{ totalInquiries }}</span></button>
          <a href="/" class="admin-sidebar__public">View public site ↗</a>
        </aside>

        <section class="admin-main">
          <div class="admin-title-row">
            <div>
              <p class="admin-kicker">{{ accountRole.toUpperCase() }} WORKSPACE</p>
              <h1>{{ activeTabLabel }}<span>.</span></h1>
            </div>
            <button v-if="['overview', 'inquiries'].includes(activeTab)" class="admin-button" :disabled="busy" @click="refreshDashboardData">Refresh data</button>
          </div>

          <p v-if="errorMessage" class="admin-message admin-message--error" role="alert">{{ errorMessage }}</p>
          <p v-if="notice" class="admin-message admin-message--success" role="status">{{ notice }}</p>

          <section v-if="activeTab === 'no-access'" class="admin-panel">
            <h2>No workspace permissions</h2>
            <p class="admin-muted">Your account is signed in, but no dashboard tools are assigned to the {{ accountRole }} role. Contact the portfolio owner to update your role.</p>
          </section>

          <template v-else-if="activeTab === 'overview'">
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
            <div class="admin-editor-heading">
              <div><h2>{{ contentTabs.find((item) => item.id === activeContent)?.label }}</h2><p>Edit the fields below, then save your changes.</p></div>
              <div class="admin-content-actions">
                <button v-if="isCollectionContent" class="admin-button" type="button" :disabled="contentDraft === null" @click="addContentItem">Add item</button>
                <button class="admin-button admin-button--primary" :disabled="busy || contentDraft === null" @click="saveContent">{{ busy ? 'Saving…' : 'Save changes' }}</button>
              </div>
            </div>
            <p v-if="contentDraft === null" class="admin-empty">Loading content…</p>
            <template v-else-if="isCollectionContent">
              <p v-if="!contentDraft?.length" class="admin-empty">No {{ activeContent }} yet. Add an item to get started.</p>
              <div v-else class="admin-content-record-list" tabindex="0" :aria-label="`${contentTabs.find((item) => item.id === activeContent)?.label} records`">
                <article v-for="(item, index) in contentDraft" :key="item.id || index" class="admin-content-record">
                  <div class="admin-content-record__heading"><h3>{{ item.title || item.role || item.fullName || `${contentTabs.find((tab) => tab.id === activeContent)?.label} ${index + 1}` }}</h3><button class="admin-row-actions__delete" type="button" @click="removeContentItem(index)">Remove</button></div>
                  <div class="admin-content-fields">
                    <label v-for="field in contentCollectionFields" :key="field.key" :class="{ 'admin-content-field--wide': field.type === 'textarea' || field.type === 'json' || field.type === 'list' }">
                      {{ field.label }}
                      <textarea v-if="field.type === 'textarea' || field.type === 'json' || field.type === 'list'" :value="contentFieldValue(item, field)" :rows="field.type === 'json' ? 5 : 3" :placeholder="field.type === 'list' ? 'Separate values with commas' : field.type === 'json' ? 'Enter valid JSON' : ''" @input="updateContentField(item, field, $event.target.value)"></textarea>
                      <input v-else-if="field.type === 'boolean'" type="checkbox" :checked="item[field.key]" @change="item[field.key] = $event.target.checked" />
                      <input v-else :type="field.type" :value="contentFieldValue(item, field)" @input="updateContentField(item, field, $event.target.value)" />
                    </label>
                  </div>
                </article>
              </div>
            </template>
            <div v-else-if="contentDraft !== null" class="admin-content-fields admin-content-fields--object">
              <label v-for="field in contentObjectFields" :key="field.key" :class="{ 'admin-content-field--wide': field.type === 'textarea' || field.type === 'json' || field.type === 'list' }">
                {{ field.label }}
                <textarea v-if="field.type === 'textarea' || field.type === 'json' || field.type === 'list'" :value="contentFieldValue(contentDraft, field)" :rows="field.type === 'json' ? 5 : 3" :placeholder="field.type === 'list' ? 'Separate values with commas' : field.type === 'json' ? 'Enter valid JSON' : ''" @input="updateContentField(contentDraft, field, $event.target.value)"></textarea>
                <input v-else-if="field.type === 'boolean'" type="checkbox" :checked="contentDraft[field.key]" @change="contentDraft[field.key] = $event.target.checked" />
                <input v-else :type="field.type" :value="contentFieldValue(contentDraft, field)" @input="updateContentField(contentDraft, field, $event.target.value)" />
              </label>
            </div>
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
            <div class="admin-table-wrap" tabindex="0" aria-label="Menu items list">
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
            <div class="admin-table-wrap" tabindex="0" aria-label="Roles list">
              <table class="admin-table"><thead><tr><th>Role</th><th>Description</th><th>Permissions</th><th>Actions</th></tr></thead>
                <tbody><tr v-for="role in roles" :key="role.id"><td>{{ role.name }}<small>ID {{ role.id }}{{ ['visitor', 'owner'].includes(role.name) ? ' Â· built in' : '' }}</small></td><td>{{ role.description }}</td><td class="admin-table__permissions">{{ role.permissionCodes.join(', ') || 'None' }}</td><td class="admin-row-actions"><button @click="editRole(role)">Edit</button><button :disabled="['visitor', 'owner'].includes(role.name)" @click="removeRole(role)">Delete</button></td></tr></tbody>
              </table>
            </div>
          </section>

          <section v-else-if="activeTab === 'users'" class="admin-panel">
            <div class="admin-editor-heading">
              <div><h2>Create a team account</h2><p>Choose a custom role. The new user must change the temporary password at first sign-in.</p></div>
            </div>
            <p v-if="!assignableRoles.length" class="admin-empty">Create a custom role in Role management before adding team accounts.</p>
            <form v-else class="admin-crud-form admin-user-form" @submit.prevent="saveUser">
              <label>Username<input v-model="userForm.username" minlength="3" maxlength="64" autocomplete="off" required /></label>
              <label>Email<input v-model="userForm.email" type="email" maxlength="320" autocomplete="off" required /></label>
              <label>Temporary password<input v-model="userForm.password" type="password" minlength="12" maxlength="256" autocomplete="new-password" required /></label>
              <label>Role<select v-model="userForm.roleId" required><option v-for="role in assignableRoles" :key="role.id" :value="String(role.id)">{{ role.name }}</option></select></label>
              <button class="admin-button admin-button--primary" type="submit" :disabled="busy">{{ busy ? 'Creating account…' : 'Create user' }}</button>
            </form>
            <p class="admin-empty">Share temporary credentials with the employee through a secure channel. They sign in using the same Sign in page.</p>
            <div class="admin-table-wrap" tabindex="0" aria-label="Users list">
              <table class="admin-table"><thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Last sign-in</th></tr></thead>
                <tbody><tr v-for="user in users" :key="user.id"><td>{{ user.username }}<small>ID {{ user.id }}</small></td><td>{{ user.email }}</td><td>{{ user.roleName }}</td><td>{{ user.isActive ? 'Active' : 'Disabled' }}{{ user.mustChangePassword ? ' · Change password required' : '' }}</td><td>{{ user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Never' }}</td></tr></tbody>
              </table>
              <p v-if="!users.length" class="admin-empty">No team accounts yet.</p>
            </div>
          </section>

          <section v-else-if="activeTab === 'security'" class="admin-security-workspace">
            <div class="admin-stat-grid">
              <article class="admin-stat-card"><span>OPEN RISKS</span><strong>{{ securityRisks.filter((item) => item.status === 'open').length }}</strong><small>Score = likelihood × impact</small></article>
              <article class="admin-stat-card"><span>HIGH / CRITICAL INCIDENTS</span><strong>{{ securityIncidents.filter((item) => ['high', 'critical'].includes(item.severity) && item.status !== 'resolved').length }}</strong><small>Unresolved response items</small></article>
              <article class="admin-stat-card"><span>AUDIT EVENTS</span><strong>{{ securityAudit.length }}</strong><small>Latest 100 management actions</small></article>
            </div>
            <section class="admin-panel">
              <div class="admin-editor-heading"><div><h2>Risk register</h2><p>Rate likelihood and impact from 1 (low) to 5 (high), then document treatment and review ownership.</p></div></div>
              <form class="admin-crud-form admin-security-form" @submit.prevent="saveSecurityRisk">
                <label>Risk title<input v-model="riskForm.title" maxlength="160" required /></label><label>Asset<input v-model="riskForm.asset" maxlength="160" required /></label>
                <label>Likelihood (1–5)<input v-model.number="riskForm.likelihood" type="number" min="1" max="5" required /></label><label>Impact (1–5)<input v-model.number="riskForm.impact" type="number" min="1" max="5" required /></label>
                <label>Owner<input v-model="riskForm.owner" maxlength="120" /></label><label>Review due<input v-model="riskForm.reviewDueAt" type="date" /></label>
                <label>Description<textarea v-model="riskForm.description" maxlength="4000" rows="3" required></textarea></label><label>Treatment<textarea v-model="riskForm.treatment" maxlength="4000" rows="3" required></textarea></label>
                <button class="admin-button admin-button--primary" :disabled="busy">Record risk</button>
              </form>
              <div class="admin-table-wrap" tabindex="0"><table class="admin-table"><thead><tr><th>Risk / asset</th><th>Score</th><th>Owner / review</th><th>Status</th><th>Treatment</th></tr></thead><tbody>
                <tr v-for="item in securityRisks" :key="item.id"><td>{{ item.title }}<small>{{ item.asset }} · {{ item.description }}</small></td><td>{{ item.likelihood * item.impact }} ({{ item.likelihood }} × {{ item.impact }})</td><td>{{ item.owner || 'Unassigned' }}<small>{{ item.reviewDueAt ? formatDate(item.reviewDueAt) : 'No review date' }}</small></td><td><select :value="item.status" aria-label="Risk status" @change="updateSecurityRecord('risk', item, $event.target.value)"><option>open</option><option>mitigating</option><option>accepted</option><option>closed</option></select></td><td>{{ item.treatment }}</td></tr>
              </tbody></table><p v-if="!securityRisks.length" class="admin-empty">No risks have been recorded.</p></div>
            </section>
            <section class="admin-panel">
              <div class="admin-editor-heading"><div><h2>Incident response log</h2><p>Record a concise summary and move each incident through investigation, containment, and resolution.</p></div></div>
              <form class="admin-crud-form admin-security-form" @submit.prevent="saveSecurityIncident"><label>Incident title<input v-model="incidentForm.title" maxlength="160" required /></label><label>Severity<select v-model="incidentForm.severity"><option>low</option><option>medium</option><option>high</option><option>critical</option></select></label><label>Summary<textarea v-model="incidentForm.summary" maxlength="4000" rows="3" required></textarea></label><button class="admin-button admin-button--primary" :disabled="busy">Log incident</button></form>
              <div class="admin-table-wrap" tabindex="0"><table class="admin-table"><thead><tr><th>Incident</th><th>Severity</th><th>Detected</th><th>Status</th></tr></thead><tbody><tr v-for="item in securityIncidents" :key="item.id"><td>{{ item.title }}<small>{{ item.summary }}</small></td><td>{{ item.severity }}</td><td>{{ formatDate(item.detectedAt) }}</td><td><select :value="item.status" aria-label="Incident status" @change="updateSecurityRecord('incident', item, $event.target.value)"><option>open</option><option>investigating</option><option>contained</option><option>resolved</option></select></td></tr></tbody></table><p v-if="!securityIncidents.length" class="admin-empty">No incidents have been reported.</p></div>
            </section>
            <section class="admin-panel"><div class="admin-editor-heading"><div><h2>Audit trail</h2><p>Management events are appended by the backend and read-only in this interface.</p></div></div><div class="admin-table-wrap" tabindex="0"><table class="admin-table"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Resource</th></tr></thead><tbody><tr v-for="event in securityAudit" :key="event.id"><td>{{ formatDate(event.createdAt) }}</td><td>{{ event.actor || 'Deleted account' }}</td><td>{{ event.action }}</td><td>{{ event.resourceType }} · {{ event.resourceId }}</td></tr></tbody></table><p v-if="!securityAudit.length" class="admin-empty">No security management audit events.</p></div></section>
          </section>

          <section v-else-if="activeTab === 'inquiries'" class="admin-inquiry-columns">
            <div class="admin-panel admin-inquiry-list" tabindex="0" aria-label="Contact inquiries list">
              <div class="admin-panel__heading"><h2>Contact inquiries</h2><span>{{ submissions.contact.length }}</span></div>
              <article v-for="item in submissions.contact" :key="item.id" class="admin-inquiry-card">
                <div><h3>{{ item.name }}</h3><time>{{ formatDate(item.createdAt) }}</time></div>
                <a :href="`mailto:${item.email}`">{{ item.email }}</a>
                <p>{{ item.message }}</p>
                <div class="admin-inquiry-delivery"><span>Owner notification: {{ emailStatusLabel(item.ownerEmailStatus) }}</span><span>Visitor acknowledgement: {{ emailStatusLabel(item.visitorEmailStatus) }}</span></div>
                <button v-if="item.ownerEmailStatus !== 'sent' || item.visitorEmailStatus !== 'sent'" class="admin-inquiry-retry" type="button" :disabled="retryingSubmissionId === item.id" @click="retryInquiryEmails(item, 'contact')">{{ retryingSubmissionId === item.id ? 'Retrying…' : 'Retry unsent email' }}</button>
              </article>
              <p v-if="!submissions.contact.length" class="admin-empty">No contact inquiries yet.</p>
            </div>
            <div class="admin-panel admin-inquiry-list" tabindex="0" aria-label="Meeting requests list">
              <div class="admin-panel__heading"><h2>Meeting requests</h2><span>{{ submissions.meetings.length }}</span></div>
              <article v-for="item in submissions.meetings" :key="item.id" class="admin-inquiry-card">
                <div><h3>{{ item.name }}</h3><time>{{ formatDate(item.createdAt) }}</time></div>
                <a :href="`mailto:${item.email}`">{{ item.email }}</a>
                <p><strong>Preferred times:</strong> {{ typeof item.preferredTimes === 'string' ? item.preferredTimes : JSON.stringify(item.preferredTimes) }}</p>
                <p v-if="item.message">{{ item.message }}</p>
                <div class="admin-inquiry-delivery"><span>Owner notification: {{ emailStatusLabel(item.ownerEmailStatus) }}</span><span>Visitor acknowledgement: {{ emailStatusLabel(item.visitorEmailStatus) }}</span></div>
                <button v-if="item.ownerEmailStatus !== 'sent' || item.visitorEmailStatus !== 'sent'" class="admin-inquiry-retry" type="button" :disabled="retryingSubmissionId === item.id" @click="retryInquiryEmails(item, 'meetings')">{{ retryingSubmissionId === item.id ? 'Retrying…' : 'Retry unsent email' }}</button>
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
.admin-login { position: relative; display: grid; grid-template-columns: 1.08fr .92fr; align-items: stretch; gap: 0; width: min(1120px, calc(100% - 64px)); min-height: min(700px, calc(100vh - 110px)); padding-top: 80px; margin: 0 auto; }
.admin-login__header { position: absolute; top: 14px; right: 0; left: 0; display: flex; align-items: center; justify-content: space-between; min-height: 31px; }
.admin-login__header-tools { display: flex; align-items: center; gap: 12px; }
.admin-login__brand { display: inline-flex; align-items: center; gap: 10px; color: #e9ebf2; font-size: 9px; font-weight: 800; letter-spacing: .13em; }
.admin-login__brand span { display: grid; width: 28px; height: 28px; place-items: center; border: 1px solid rgba(255,114,182,.5); color: #ff72b6; font: 9px 'DM Mono', monospace; }
.admin-login__header-label { color: #777d8c; font: 8px 'DM Mono', monospace; letter-spacing: .12em; }
.admin-back { position: absolute; top: 49px; right: 0; z-index: 2; color: #a4a8b6; font-size: 10px; transition: color .2s ease; }
.admin-back:hover, .admin-login__footer-link:hover { color: #ff72b6; }
.admin-login__intro { position: relative; display: flex; flex-direction: column; min-height: 590px; padding: 38px 44px 25px; overflow: hidden; border: 1px solid rgba(225,229,255,.12); background: radial-gradient(ellipse at 52% 66%, rgba(255,114,182,.1), transparent 43%), linear-gradient(145deg, #141722, #0d0f17 76%); }
.admin-login__monogram { display: grid; width: 38px; height: 38px; margin-bottom: 42px; place-items: center; border: 1px solid rgba(255,114,182,.55); color: #ff72b6; font: 12px 'DM Mono', monospace; }
.admin-login__intro h2 { position: relative; z-index: 1; margin: 14px 0 14px; font-size: clamp(36px, 4.5vw, 58px); font-weight: 500; letter-spacing: -.07em; line-height: 1.01; }
.admin-login__intro h2 span { color: #aab0bc; }
.admin-login__copy { position: relative; z-index: 1; max-width: 320px; margin: 0; color: #a4a8b6; font-size: 11px; line-height: 1.9; }
.admin-login__visual { position: absolute; right: 10%; bottom: 45px; width: 220px; height: 220px; }
.admin-login__orbit { position: absolute; top: 50%; left: 50%; border: 1px solid rgba(255,114,182,.23); border-radius: 50%; transform: translate(-50%, -50%); }
.admin-login__orbit--outer { width: 100%; height: 100%; box-shadow: 0 0 0 18px rgba(255,114,182,.025), 0 0 0 39px rgba(255,114,182,.018); }
.admin-login__orbit--inner { width: 67%; height: 67%; border-color: rgba(216,171,255,.32); transform: translate(-50%, -50%) rotateX(58deg) rotate(-28deg); }
.admin-login__core { position: absolute; top: 50%; left: 50%; display: grid; width: 65px; height: 65px; place-items: center; border: 1px solid rgba(255,114,182,.48); color: #ff72b6; background: rgba(10,11,18,.7); font: 11px 'DM Mono', monospace; transform: translate(-50%, -50%) rotate(45deg); }
.admin-login__node { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: #d8abff; box-shadow: 0 0 15px rgba(216,171,255,.8); }
.admin-login__node--one { top: 14%; left: 28%; }
.admin-login__node--two { right: 8%; bottom: 28%; background: #ff72b6; box-shadow: 0 0 15px rgba(255,114,182,.8); }
.admin-login__meta { position: relative; z-index: 1; display: flex; justify-content: space-between; gap: 12px; margin-top: auto; color: #777d8c; font: 8px 'DM Mono', monospace; letter-spacing: .08em; }
.admin-login__card { display: flex; flex-direction: column; justify-content: center; width: auto; padding: 42px clamp(28px, 5vw, 62px); border: 1px solid rgba(225,229,255,.12); border-left: 0; background: rgba(17,19,28,.94); }
.admin-login__card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 50px; }
.admin-login__lock { display: grid; width: 31px; height: 31px; place-items: center; border: 1px solid rgba(255,114,182,.3); color: #ff72b6; font: 9px 'DM Mono', monospace; }
.admin-login__card .admin-kicker { margin-bottom: 0; }
.admin-login__card h1 { margin: 10px 0 8px; font-size: clamp(34px, 4vw, 48px); }
.admin-login__card form { margin-top: 28px; }
.admin-login__divider { display: flex; align-items: center; gap: 12px; margin: 18px 0 14px; color: #777d8c; font: 9px 'DM Mono', monospace; }
.admin-login__divider::before, .admin-login__divider::after { flex: 1; height: 1px; background: rgba(225,229,255,.14); content: ''; }
.admin-login__google-button { display: flex; justify-content: center; min-height: 40px; }
.admin-password-field { position: relative; width: 100%; }
.admin-password-field input { padding-right: 44px; }
.admin-password-toggle { position: absolute; top: 50%; right: 9px; display: grid; width: 28px; height: 28px; place-items: center; padding: 5px; border: 0; color: #a4a8b6; background: transparent; cursor: pointer; transform: translateY(-50%); }
.admin-password-toggle:hover, .admin-password-toggle:focus-visible { color: #ff72b6; }
.admin-password-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
.admin-password-toggle svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }
.admin-token-hint { margin: -4px 0 2px; color: #777d8c; font-size: 9px; line-height: 1.6; }
.admin-login__card .admin-button { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 46px; margin-top: 8px; padding-inline: 15px; }
.admin-login__footer-link { display: flex; justify-content: space-between; margin-top: 28px; color: #a4a8b6; font-size: 10px; }
.admin-login__footer-link span { color: #ff72b6; }
.admin-login__account-request { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; margin-top: 17px; border-top: 1px solid rgba(225,229,255,.1); color: #a4a8b6; font-size: 10px; }
.admin-login__account-link { padding: 0; border: 0; color: #ff72b6; background: transparent; font-size: 10px; font-weight: 700; cursor: pointer; }
.admin-login__account-link:hover { color: #ffd0e6; }
.admin-login__account-link span { margin-left: 5px; }
.admin-visitor-return { display: flex; width: max-content; margin: 22px 0 12px; }
.admin-login__footer { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 15px; padding: 16px 2px 0; border-top: 1px solid rgba(225,229,255,.1); color: #777d8c; font: 8px 'DM Mono', monospace; letter-spacing: .08em; }
.admin-login__footer i { color: #ff72b6; font-style: normal; }
.admin-kicker { color: #ff72b6; font: 9px 'DM Mono', monospace; letter-spacing: .13em; }
h1 { margin: 13px 0; font-size: clamp(32px, 5vw, 48px); font-weight: 500; letter-spacing: -.06em; }
h1 span { color: #ff72b6; }
.admin-muted, .admin-editor-heading p { color: #a4a8b6; font-size: 12px; line-height: 1.7; }
.admin-login form { display: grid; gap: 12px; margin-top: 28px; }
.admin-login label { color: #c4c7d1; font-size: 11px; }
.admin-login input, textarea { width: 100%; border: 1px solid rgba(225,229,255,.18); border-radius: 0; padding: 12px; color: #eff1f7; background: #0b0c13; font: 12px 'DM Mono', monospace; }
.admin-button, .admin-quiet-button { min-height: 38px; padding: 0 14px; border: 1px solid rgba(225,229,255,.2); color: #e8eaf0; background: transparent; font-size: 11px; cursor: pointer; }
.admin-button:hover, .admin-quiet-button:hover { border-color: #ff72b6; }
.admin-button:disabled { opacity: .55; cursor: wait; }
.admin-button--primary { border-color: #ff72b6; color: #0a0b12; background: #ff72b6; font-weight: 700; }
.admin-message { margin: 18px 0; padding: 11px 13px; font-size: 11px; }
.admin-message--error { border: 1px solid rgba(255,120,120,.35); color: #ffaaaa; background: rgba(255,80,80,.07); }
.admin-message--success { border: 1px solid rgba(255,114,182,.28); color: #ff72b6; background: rgba(255,114,182,.06); }
.admin-header { display: flex; align-items: center; justify-content: space-between; height: 68px; padding: 0 28px; border-bottom: 1px solid rgba(225,229,255,.1); }
.admin-brand { display: flex; align-items: center; gap: 10px; font-size: 10px; font-weight: 800; letter-spacing: .1em; }
.admin-brand span { display: grid; width: 29px; height: 29px; place-items: center; border: 1px solid #ff72b6; color: #ff72b6; }
.admin-header__right { display: flex; align-items: center; gap: 20px; }
.admin-role { display: flex; align-items: center; gap: 8px; color: #a4a8b6; font: 9px 'DM Mono', monospace; letter-spacing: .08em; }
.admin-role i { width: 6px; height: 6px; border-radius: 50%; background: #ff72b6; box-shadow: 0 0 10px #ff72b6; }
.admin-layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 68px); }
.admin-sidebar { display: flex; flex-direction: column; gap: 7px; padding: 28px 16px; border-right: 1px solid rgba(225,229,255,.1); }
.admin-sidebar .admin-kicker { padding: 0 12px; }
.admin-sidebar button, .admin-sidebar__public { display: flex; align-items: center; justify-content: space-between; min-height: 40px; padding: 0 12px; border: 0; color: #a4a8b6; background: transparent; text-align: left; font: inherit; font-size: 11px; cursor: pointer; }
.admin-sidebar button:hover, .admin-sidebar button.is-active { color: #eff1f7; background: rgba(225,229,255,.07); }
.admin-sidebar button span { color: #ff72b6; font: 10px 'DM Mono', monospace; }
.admin-sidebar__public { margin-top: auto; color: #ff72b6; }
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
.admin-content-tabs button.is-active { border-color: rgba(255,114,182,.35); color: #ff72b6; background: rgba(255,114,182,.05); }
.admin-content-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.admin-content-record-list, .admin-inquiry-list, .admin-table-wrap, .admin-role-form fieldset { scrollbar-width: thin; scrollbar-color: rgba(255,114,182,.5) rgba(255,255,255,.035); overscroll-behavior: contain; }
.admin-content-record-list { max-height: 56vh; overflow-y: auto; padding-right: 5px; }
.admin-content-record { padding: 18px; margin-top: 14px; border: 1px solid rgba(225,229,255,.12); background: rgba(0,0,0,.1); }
.admin-content-record__heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.admin-content-record__heading h3 { margin: 0; font-size: 13px; font-weight: 600; }
.admin-row-actions__delete { padding: 5px 8px; border: 0; color: #ffaaaa; background: transparent; font-size: 10px; cursor: pointer; }
.admin-content-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.admin-content-fields > label { display: grid; align-content: start; gap: 7px; color: #a4a8b6; font-size: 10px; }
.admin-content-fields .admin-content-field--wide { grid-column: 1 / -1; }
.admin-content-fields input:not([type="checkbox"]), .admin-content-fields textarea { width: 100%; min-width: 0; border: 1px solid rgba(225,229,255,.16); border-radius: 0; padding: 10px; color: #eff1f7; background: #0b0c13; font: 11px 'DM Mono', monospace; }
.admin-content-fields textarea { min-height: 86px; resize: vertical; line-height: 1.6; }
.admin-content-fields input[type="checkbox"] { accent-color: #ff72b6; }
.admin-content-fields--object { padding-top: 8px; }
.admin-editor-heading, .admin-panel__heading { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin: 20px 0 14px; }
.admin-editor-heading h2, .admin-panel__heading h2 { margin: 0; font-size: 15px; font-weight: 500; }
.admin-editor-heading p { margin: 5px 0 0; font-size: 10px; }
textarea { min-height: 360px; resize: vertical; line-height: 1.7; }
.admin-inquiry-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 14px; }
.admin-panel__heading { margin-top: 0; }
.admin-panel__heading span { color: #ff72b6; font: 10px 'DM Mono', monospace; }
.admin-inquiry-card { padding: 15px 0; border-top: 1px solid rgba(225,229,255,.1); }
.admin-inquiry-card > div { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.admin-inquiry-card h3 { margin: 0; font-size: 12px; font-weight: 600; }
.admin-inquiry-card time { color: #777d8c; font: 9px 'DM Mono', monospace; }
.admin-inquiry-card a { display: inline-block; margin-top: 6px; color: #ff72b6; font-size: 10px; }
.admin-inquiry-card p, .admin-empty { color: #a4a8b6; font-size: 11px; line-height: 1.7; overflow-wrap: anywhere; }
.admin-inquiry-delivery { display: flex; flex-wrap: wrap; gap: 8px 14px; margin-top: 10px; color: #9298a8; font: 9px 'DM Mono', monospace; }
.admin-inquiry-retry { margin-top: 8px; border: 1px solid rgba(255,114,182,.35); padding: 6px 9px; color: #ff9bc9; background: transparent; font: 9px 'DM Mono', monospace; cursor: pointer; }
.admin-inquiry-retry:disabled { opacity: .55; cursor: wait; }
.admin-empty { margin: 20px 0 4px; }
.admin-crud-form { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 12px; padding: 16px; margin-bottom: 24px; border: 1px solid rgba(225,229,255,.1); background: rgba(0,0,0,.13); }
.admin-user-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.admin-crud-form > label { display: grid; gap: 7px; color: #a4a8b6; font-size: 10px; }
.admin-crud-form input:not([type="checkbox"]), .admin-crud-form select { width: 100%; min-width: 0; height: 38px; padding: 0 10px; border: 1px solid rgba(225,229,255,.16); border-radius: 0; color: #eff1f7; background: #0b0c13; font: 10px 'DM Mono', monospace; }
.admin-crud-form select option { color: #eff1f7; background: #11131c; }
.admin-crud-form .admin-checkbox { display: flex; align-items: center; gap: 8px; min-height: 38px; }
.admin-role-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.admin-role-form fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; max-height: 260px; overflow-y: auto; padding: 12px; border: 1px solid rgba(225,229,255,.15); }
.admin-role-form legend { padding: 0 6px; color: #a4a8b6; font-size: 10px; }
.admin-permission { display: flex; align-items: flex-start; gap: 8px; color: #c5c8d2; }
.admin-permission input, .admin-checkbox input { accent-color: #ff72b6; }
.admin-permission strong, .admin-permission small { display: block; }
.admin-permission strong { font: 9px 'DM Mono', monospace; }
.admin-permission small { margin-top: 3px; color: #777d8c; font-size: 9px; line-height: 1.4; }
.admin-table-wrap { max-width: 100%; max-height: 56vh; overflow: auto; }
.admin-inquiry-list { max-height: 56vh; overflow-y: auto; }
.admin-content-record-list::-webkit-scrollbar, .admin-inquiry-list::-webkit-scrollbar, .admin-table-wrap::-webkit-scrollbar, .admin-role-form fieldset::-webkit-scrollbar { width: 8px; height: 8px; }
.admin-content-record-list::-webkit-scrollbar-track, .admin-inquiry-list::-webkit-scrollbar-track, .admin-table-wrap::-webkit-scrollbar-track, .admin-role-form fieldset::-webkit-scrollbar-track { background: rgba(255,255,255,.035); }
.admin-content-record-list::-webkit-scrollbar-thumb, .admin-inquiry-list::-webkit-scrollbar-thumb, .admin-table-wrap::-webkit-scrollbar-thumb, .admin-role-form fieldset::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 8px; background: rgba(255,114,182,.5); background-clip: padding-box; }
.admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 10px; }
.admin-table th { padding: 10px; border-bottom: 1px solid rgba(225,229,255,.14); color: #777d8c; font: 8px 'DM Mono', monospace; letter-spacing: .07em; text-transform: uppercase; white-space: nowrap; }
.admin-table td { max-width: 280px; padding: 12px 10px; border-bottom: 1px solid rgba(225,229,255,.08); color: #c5c8d2; vertical-align: top; }
.admin-table td small { display: block; margin-top: 4px; color: #777d8c; font: 8px 'DM Mono', monospace; }
.admin-table__link, .admin-table__permissions { overflow-wrap: anywhere; }
.admin-row-actions { white-space: nowrap; }
.admin-row-actions button { padding: 3px 6px; border: 0; color: #ff72b6; background: none; font-size: 9px; cursor: pointer; }
.admin-row-actions button + button { color: #ffaaaa; }
.admin-row-actions button:disabled { opacity: .4; cursor: not-allowed; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; clip-path: inset(50%); border: 0; }
@media (max-width: 900px) { .admin-layout { grid-template-columns: 175px minmax(0, 1fr); } .admin-stat-grid { grid-template-columns: repeat(2, 1fr); } .admin-inquiry-columns { grid-template-columns: 1fr; } }
@media (max-width: 760px) { .admin-login { grid-template-columns: 1fr; width: min(520px, calc(100% - 32px)); min-height: 0; padding-top: 80px; padding-bottom: 24px; } .admin-login__header-label { display: none; } .admin-back { top: 48px; } .admin-login__intro { min-height: 330px; padding: 24px; } .admin-login__monogram { margin-bottom: 23px; } .admin-login__intro h2 { font-size: clamp(34px, 9vw, 48px); } .admin-login__copy { max-width: 270px; } .admin-login__visual { right: 15px; bottom: 36px; width: 130px; height: 130px; opacity: .78; } .admin-login__core { width: 43px; height: 43px; } .admin-login__meta { max-width: 100%; font-size: 7px; } .admin-login__meta span:last-child { text-align: right; } .admin-login__card { min-height: 440px; padding: 28px 24px; border-top: 0; border-left: 1px solid rgba(225,229,255,.12); } .admin-login__card-top { margin-bottom: 35px; } .admin-login__footer { grid-column: 1; flex-direction: column; padding-inline: 8px; } .admin-content-fields { grid-template-columns: 1fr; } .admin-content-fields .admin-content-field--wide { grid-column: auto; } }
@media (max-width: 620px) { .admin-header { padding: 0 16px; } .admin-role { display: none; } .admin-layout { display: block; } .admin-sidebar { flex-direction: row; gap: 3px; padding: 8px 12px; overflow-x: auto; border-right: 0; border-bottom: 1px solid rgba(225,229,255,.1); } .admin-sidebar .admin-kicker, .admin-sidebar__public { display: none; } .admin-sidebar button { flex: 0 0 auto; padding: 0 10px; font-size: 10px; } .admin-main { padding: 26px 16px; } .admin-title-row { align-items: end; } .admin-stat-grid { gap: 8px; } .admin-stat-card { min-height: 132px; padding: 13px; } .admin-stat-card span { font-size: 7px; } .admin-stat-card strong { font-size: 28px; } .admin-stat-card small { font-size: 9px; } .admin-panel { padding: 15px; } .admin-editor-heading { align-items: end; } .admin-crud-form, .admin-role-form { grid-template-columns: 1fr; } .admin-role-form fieldset { grid-template-columns: 1fr; } }

:global(html[data-theme='nebula']) .admin-page { color: var(--ink); background: var(--background); }
:global(html[data-theme='nebula']) .admin-login__intro, :global(html[data-theme='nebula']) .admin-login__card,
:global(html[data-theme='nebula']) .admin-header, :global(html[data-theme='nebula']) .admin-stat-card,
:global(html[data-theme='nebula']) .admin-panel { border-color: var(--line); background: linear-gradient(145deg, rgba(22,27,52,.94), rgba(13,17,34,.96)); }
:global(html[data-theme='nebula']) .admin-page p, :global(html[data-theme='nebula']) .admin-stat-card span,
:global(html[data-theme='nebula']) .admin-stat-card small, :global(html[data-theme='nebula']) .admin-table th { color: var(--muted); }
:global(html[data-theme='nebula']) .admin-crud-form { border-color: var(--line); background: rgba(185,196,255,.035); }
:global(html[data-theme='nebula']) .admin-crud-form input:not([type="checkbox"]),
:global(html[data-theme='nebula']) .admin-crud-form select, :global(html[data-theme='nebula']) .admin-crud-form textarea { border-color: var(--line); color: var(--ink); background: #0a0e20; }
:global(html[data-theme='nebula']) .admin-sidebar { border-color: var(--line); background: rgba(17,22,42,.65); }
:global(html[data-theme='nebula']) .admin-button--primary { border-color: var(--mint); color: #0a0b18; background: var(--mint); }
:global(html[data-theme='light']) .admin-login__account-request { border-color: var(--line); color: var(--muted); }
:global(html[data-theme='light']) .admin-login__account-link { color: var(--mint); }
</style>
