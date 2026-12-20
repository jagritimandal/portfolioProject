const MAX_ATTEMPTS = 5
const attemptsByAddress = new Map()

function indiaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map(({ type, value }) => [type, value]))
}

function getIndiaDayKey(date = new Date()) {
  const { year, month, day } = indiaDateParts(date)
  return `${year}-${month}-${day}`
}

function getIndiaDayEnd(date = new Date()) {
  const { year, month, day } = indiaDateParts(date)
  return Date.UTC(Number(year), Number(month) - 1, Number(day) + 1) - (5.5 * 60 * 60 * 1000)
}

export function limitPublicSubmissions(request, response, next) {
  const now = Date.now()
  const dayKey = getIndiaDayKey()
  const resetAt = getIndiaDayEnd()
  const address = request.ip || request.socket.remoteAddress || 'unknown'
  const record = attemptsByAddress.get(address)

  if (!record || record.dayKey !== dayKey) {
    attemptsByAddress.set(address, { count: 1, dayKey, resetAt })
  } else if (record.count >= MAX_ATTEMPTS) {
    response.setHeader('Retry-After', Math.ceil((record.resetAt - now) / 1000))
    return response.status(429).json({ error: 'Daily limit reached: you can send up to five contact or meeting requests per day.' })
  } else {
    record.count += 1
  }

  for (const [key, value] of attemptsByAddress) {
    if (value.dayKey !== dayKey) attemptsByAddress.delete(key)
  }
  if (attemptsByAddress.size > 10000) attemptsByAddress.delete(attemptsByAddress.keys().next().value)
  next()
}
