const VISITOR_ID_KEY = 'portfolio:visitor-id'
const LAST_COUNTED_KEY = 'portfolio:last-counted-at'
const DEDUPE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

function createVisitorId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  if (!window.crypto?.getRandomValues) return null

  const bytes = window.crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function getOrCreateVisitorId() {
  try {
    const storedId = localStorage.getItem(VISITOR_ID_KEY)
    if (storedId) return storedId

    const visitorId = createVisitorId()
    if (visitorId) localStorage.setItem(VISITOR_ID_KEY, visitorId)
    return visitorId
  } catch {
    return null
  }
}

export async function loadVisitorCount() {
  const visitorId = getOrCreateVisitorId()
  if (visitorId) {
    try {
      const lastCountedAt = Number(localStorage.getItem(LAST_COUNTED_KEY)) || 0
      if (Date.now() - lastCountedAt >= DEDUPE_WINDOW_MS) {
        const visitResponse = await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId }),
        })
        if (visitResponse.ok) localStorage.setItem(LAST_COUNTED_KEY, String(Date.now()))
      }
    } catch {
      // Keep the portfolio usable if the visitor counter is unavailable.
    }
  }

  const countResponse = await fetch('/api/visits/count')
  if (!countResponse.ok) throw new Error('Visitor count request failed.')
  const counts = await countResponse.json()
  return counts.uniqueVisitors
}
