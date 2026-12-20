const CONTENT_TYPES = ['profile', 'skills', 'experience', 'projects', 'services', 'resume', 'menus']

export async function loadPortfolioContent() {
  const entries = await Promise.all(CONTENT_TYPES.map(async (type) => {
    const response = await fetch(`/api/${type}`)
    if (!response.ok) throw new Error(`Could not load ${type} content.`)
    return [type, await response.json()]
  }))
  return Object.fromEntries(entries)
}
