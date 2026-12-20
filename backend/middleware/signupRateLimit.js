const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 5
const attemptsByAddress = new Map()

export function limitSignupAttempts(request, response, next) {
  const now = Date.now()
  const address = request.ip || request.socket.remoteAddress || 'unknown'
  const existing = attemptsByAddress.get(address)
  if (!existing || existing.resetAt <= now) {
    attemptsByAddress.set(address, { count: 1, resetAt: now + WINDOW_MS })
  } else if (existing.count >= MAX_ATTEMPTS) {
    response.setHeader('Retry-After', Math.ceil((existing.resetAt - now) / 1000))
    return response.status(429).json({ error: 'Too many account creation attempts. Try again later.' })
  } else {
    existing.count += 1
  }

  for (const [key, value] of attemptsByAddress) {
    if (value.resetAt <= now) attemptsByAddress.delete(key)
  }
  if (attemptsByAddress.size > 10000) attemptsByAddress.delete(attemptsByAddress.keys().next().value)
  next()
}
