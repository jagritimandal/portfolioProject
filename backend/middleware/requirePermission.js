import { findCredentialByToken } from '../models/accessModel.js'
import { findSession } from '../models/authModel.js'
import { getCookie, SESSION_COOKIE } from './requireUserSession.js'

export function requirePermission(permission) {
  return async (request, response, next) => {
    try {
      const sessionToken = getCookie(request, SESSION_COOKIE)
      const sessionUser = sessionToken ? await findSession(sessionToken) : null
      if (sessionUser) {
        if (sessionUser.mustChangePassword) {
          return response.status(403).json({ error: 'Change your temporary password before using the dashboard.' })
        }
        request.authUser = sessionUser
        request.role = sessionUser.role
        request.permissions = sessionUser.permissions
      } else {
        const configuredToken = process.env.ADMIN_API_TOKEN
        if (!configuredToken || configuredToken.length < 32 || configuredToken.startsWith('replace-with-')) {
          return response.status(503).json({ error: 'Owner API is not configured.' })
        }
        const authorization = request.get('authorization') || ''
        const token = authorization.startsWith('Bearer ')
          ? authorization.slice('Bearer '.length)
          : ''
        if (!token) return response.status(401).json({ error: 'Authentication required.' })
        const credential = await findCredentialByToken(token)
        if (!credential) return response.status(401).json({ error: 'Invalid bearer token.' })
        request.role = credential.role
        request.permissions = credential.permissions
      }
      if (!request.permissions.includes(permission)) {
        return response.status(403).json({ error: 'Permission denied.' })
      }
      next()
    } catch (error) {
      next(error)
    }
  }
}
