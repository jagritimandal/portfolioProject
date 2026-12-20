import { createHash, timingSafeEqual } from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import {
  changeUserPassword,
  countUsers,
  countOwnerAccounts,
  createSession,
  createSuperAdmin,
  createVisitorAccount,
  findUserForLogin,
  linkGoogleIdentity,
  recordLoginFailure,
  recordLoginSuccess,
  revokeSession,
  verifyPassword,
  verifyUnknownUserPassword,
} from '../models/authModel.js'
import { getCookie, SESSION_COOKIE } from '../middleware/requireUserSession.js'
import { HttpError } from '../services/httpError.js'

const SESSION_SECONDS = 8 * 60 * 60
const GENERIC_LOGIN_ERROR = 'Sign-in failed. Check your credentials and try again.'
const googleClient = new OAuth2Client()

function setSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader('Set-Cookie', `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`)
}

function clearSessionCookie(response) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  response.setHeader('Set-Cookie', `${SESSION_COOKIE}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0${secure}`)
}

function readCredentials(body = {}) {
  const username = typeof body.username === 'string' ? body.username.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (!username || username.length > 64 || !password || password.length > 256) {
    throw new HttpError(400, 'Enter a valid username and password.')
  }
  if (email && (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new HttpError(400, 'Enter a valid email address.')
  }
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.')
  return { username, email, password }
}

function safeSecretEqual(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string') return false
  const actualHash = createHash('sha256').update(actual).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  return timingSafeEqual(actualHash, expectedHash)
}

export async function setupSuperAdmin(request, response) {
  const expectedSecret = process.env.ADMIN_SETUP_TOKEN
  if (!expectedSecret || expectedSecret.length < 32 || expectedSecret.startsWith('replace-with-')) {
    throw new HttpError(503, 'One-time administrator setup is not configured.')
  }
  if (!safeSecretEqual(request.body?.setupToken, expectedSecret)) {
    throw new HttpError(403, 'Setup is not authorized.')
  }
  if (await countUsers()) throw new HttpError(409, 'Administrator setup has already been completed.')

  const { username, email, password } = readCredentials(request.body)
  const user = await createSuperAdmin({ username, email, password })
  if (!user) throw new HttpError(409, 'Administrator setup has already been completed.')
  response.status(201).json({
    message: 'Super-admin account created. Sign in and change the temporary password.',
    user,
  })
}

export async function registerVisitor(request, response) {
  if (!await countOwnerAccounts()) {
    throw new HttpError(503, 'Visitor registration is unavailable until the owner account has been set up.')
  }
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.')
  }
  if (!email.endsWith('@gmail.com')) throw new HttpError(400, 'Use a Gmail address to create a visitor account.')
  if (password.length < 12 || password.length > 256) {
    throw new HttpError(400, 'Password must be at least 12 characters.')
  }

  try {
    const user = await createVisitorAccount({ email, password })
    response.status(201).json({ registered: true, user: { email: user.email, role: user.role } })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An account with this email already exists. Sign in instead.')
    throw error
  }
}

export async function login(request, response) {
  const identifier = typeof request.body?.identifier === 'string' ? request.body.identifier.trim() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (!identifier || identifier.length > 320 || !password || password.length > 256) {
    throw new HttpError(400, 'Enter your account and password.')
  }

  const user = await findUserForLogin(identifier)
  if (!user) {
    await verifyUnknownUserPassword(password)
    throw new HttpError(401, GENERIC_LOGIN_ERROR)
  }
  const locked = user.locked_until && new Date(user.locked_until).getTime() > Date.now()
  const valid = await verifyPassword(password, user.password_hash)
  if (locked || !user.is_active || !valid) {
    if (!locked && user.is_active) await recordLoginFailure(user)
    throw new HttpError(401, GENERIC_LOGIN_ERROR)
  }

  await recordLoginSuccess(user.id)
  const session = await createSession(user.id)
  setSessionCookie(response, session.token)
  response.json({
    authenticated: true,
    mustChangePassword: Boolean(user.must_change_password),
    expiresAt: session.expiresAt,
    user: { username: user.username, email: user.email, role: user.role },
  })
}

export async function loginWithGoogle(request, response) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const credential = typeof request.body?.credential === 'string' ? request.body.credential : ''
  if (!clientId) throw new HttpError(503, 'Google sign-in is not configured.')
  if (!credential || credential.length > 8192) throw new HttpError(400, 'Google sign-in credential is missing or invalid.')

  let payload
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: clientId })
    payload = ticket.getPayload()
  } catch {
    throw new HttpError(401, GENERIC_LOGIN_ERROR)
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new HttpError(401, GENERIC_LOGIN_ERROR)
  }

  const user = await linkGoogleIdentity({ subject: payload.sub, email: payload.email.toLowerCase() })
  if (!user) throw new HttpError(401, GENERIC_LOGIN_ERROR)
  await recordLoginSuccess(user.id)
  const session = await createSession(user.id)
  setSessionCookie(response, session.token)
  response.json({
    authenticated: true,
    mustChangePassword: user.mustChangePassword,
    expiresAt: session.expiresAt,
    user: { username: user.username, email: user.email, role: user.role },
  })
}

export function getSession(request, response) {
  if (!request.authUser) return response.status(401).json({ authenticated: false })
  response.json({
    authenticated: true,
    mustChangePassword: request.authUser.mustChangePassword,
    user: {
      username: request.authUser.username,
      email: request.authUser.email,
      role: request.authUser.role,
      permissions: request.authUser.permissions,
    },
  })
}

export async function changePassword(request, response) {
  const oldPassword = typeof request.body?.oldPassword === 'string' ? request.body.oldPassword : ''
  const newPassword = typeof request.body?.newPassword === 'string' ? request.body.newPassword : ''
  if (!oldPassword || newPassword.length < 8 || newPassword.length > 256) {
    throw new HttpError(400, 'Enter your current password and a new password of at least 8 characters.')
  }
  if (oldPassword === newPassword) throw new HttpError(400, 'Choose a different new password.')
  if (!await changeUserPassword(request.authUser.id, oldPassword, newPassword)) {
    throw new HttpError(400, 'Current password is incorrect.')
  }
  response.json({ changed: true, mustChangePassword: false })
}

export async function logout(request, response) {
  const token = getCookie(request, SESSION_COOKIE)
  if (token) await revokeSession(token)
  clearSessionCookie(response)
  response.json({ loggedOut: true })
}
