import { findAllRoles, findRoleById } from '../models/roleModel.js'
import { findAllUsers, insertEmployeeAccount } from '../models/userModel.js'
import { HttpError } from './httpError.js'

const usernamePattern = /^[A-Za-z0-9._-]{3,64}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function listUsers() {
  return findAllUsers()
}

export async function listAssignableRoles(actorPermissions) {
  const allowedPermissions = new Set(actorPermissions || [])
  const allRoles = await findAllRoles()
  return allRoles.filter((role) =>
    !['visitor', 'owner'].includes(role.name)
      && role.permissionCodes.every((permission) => allowedPermissions.has(permission)),
  )
}

export async function createEmployeeAccount(input, actorPermissions = []) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'A user account object is required.')
  }

  const username = typeof input.username === 'string' ? input.username.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  const roleId = Number(input.roleId)

  if (!usernamePattern.test(username)) {
    throw new HttpError(400, 'Username must be 3–64 letters, numbers, dots, underscores, or hyphens.')
  }
  if (email.length > 320 || !emailPattern.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.')
  }
  if (password.length < 12 || password.length > 256) {
    throw new HttpError(400, 'Set a temporary password with at least 12 characters.')
  }
  if (!Number.isSafeInteger(roleId) || roleId < 1) {
    throw new HttpError(400, 'Choose a valid employee role.')
  }

  const role = await findRoleById(roleId)
  if (!role) throw new HttpError(400, 'Choose an existing role.')
  if (['visitor', 'owner'].includes(role.name)) {
    throw new HttpError(400, 'Employee accounts must use a custom role, not visitor or owner.')
  }
  if (role.permissionCodes.some((permission) => !actorPermissions.includes(permission))) {
    throw new HttpError(403, 'You can only assign a role with permissions you already have.')
  }

  try {
    const id = await insertEmployeeAccount({ username, email, password, roleId })
    return { id, username, email, roleId: role.id, roleName: role.name, mustChangePassword: true }
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'That username or email is already in use.')
    throw error
  }
}
