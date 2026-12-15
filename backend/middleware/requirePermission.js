import { findCredentialByToken } from '../models/accessModel.js'

export function requirePermission(permission) {
  return async (request, response, next) => {
    const configuredToken = process.env.ADMIN_API_TOKEN
    if (!configuredToken || configuredToken.length < 32 || configuredToken.startsWith('replace-with-')) {
      return response.status(503).json({ error: 'Owner API is not configured.' })
    }

    const authorization = request.get('authorization') || ''
    const token = authorization.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : ''
    if (!token) return response.status(401).json({ error: 'Authentication required.' })

    try {
      const credential = await findCredentialByToken(token)
      if (!credential) return response.status(401).json({ error: 'Invalid bearer token.' })
      if (!credential.permissions.includes(permission)) {
        return response.status(403).json({ error: 'Permission denied.' })
      }
      request.role = credential.role
      request.permissions = credential.permissions
      next()
    } catch (error) {
      next(error)
    }
  }
}
