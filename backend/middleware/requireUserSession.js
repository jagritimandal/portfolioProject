import { findSession } from '../models/authModel.js'

export const SESSION_COOKIE = 'portfolio_admin_session'

export function getCookie(request, name) {
  const cookies = request.headers.cookie || ''
  for (const part of cookies.split(';')) {
    const separator = part.indexOf('=')
    if (separator < 0) continue
    if (part.slice(0, separator).trim() === name) return decodeURIComponent(part.slice(separator + 1).trim())
  }
  return ''
}

export async function requireUserSession(request, response, next) {
  try {
    const token = getCookie(request, SESSION_COOKIE)
    const user = token ? await findSession(token) : null
    if (!user) return response.status(401).json({ error: 'Authentication required.' })
    request.authToken = token
    request.authUser = user
    next()
  } catch (error) {
    next(error)
  }
}
