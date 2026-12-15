const THEME_KEY = 'portfolio:theme'
const THEMES = new Set(['orbital', 'nebula'])

export function getSavedTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY)
    if (THEMES.has(savedTheme)) return savedTheme
    return 'orbital'
  } catch {
    return 'orbital'
  }
}

export function setTheme(theme) {
  const nextTheme = THEMES.has(theme) ? theme : 'orbital'
  document.documentElement.dataset.theme = nextTheme
  try {
    localStorage.setItem(THEME_KEY, nextTheme)
  } catch {
    // Theme still applies for this page load when storage is unavailable.
  }
  return nextTheme
}

export function initializeTheme() {
  return setTheme(getSavedTheme())
}
