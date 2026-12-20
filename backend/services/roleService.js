import {
  deleteRoleById,
  findAllPermissions,
  findAllRoles,
  findRoleById,
  insertRole,
  updateRoleById,
} from '../models/roleModel.js'
import { HttpError } from './httpError.js'

const systemRoles = new Set(['visitor', 'owner'])
const requiredOwnerPermissions = [
  'portfolio:read',
  'inquiry:create',
  'visitors:count',
  'content:manage',
  'submissions:read',
  'menus:manage',
  'roles:manage',
  'users:manage',
]
const roleNamePattern = /^[a-z][a-z0-9_-]{1,39}$/

function validateRole(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'A role object is required.')
  }
  if (typeof input.name !== 'string' || !roleNamePattern.test(input.name)) {
    throw new HttpError(400, 'Role name must be 2–40 lowercase letters, numbers, underscores, or hyphens.')
  }
  if (typeof input.description !== 'string' || !input.description.trim() || input.description.length > 255) {
    throw new HttpError(400, 'A role description of 1–255 characters is required.')
  }
  if (!Array.isArray(input.permissionCodes) || input.permissionCodes.some((code) => typeof code !== 'string')) {
    throw new HttpError(400, 'permissionCodes must be an array of permission codes.')
  }
  return {
    name: input.name,
    description: input.description.trim(),
    permissionCodes: [...new Set(input.permissionCodes)],
  }
}

async function validatePermissions(codes) {
  const permissions = await findAllPermissions()
  const available = new Set(permissions.map((permission) => permission.code))
  if (codes.some((code) => !available.has(code))) {
    throw new HttpError(400, 'One or more permission codes do not exist.')
  }
}

function translateDuplicate(error) {
  if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'A role with that name already exists.')
  throw error
}

export async function listRoles() {
  return findAllRoles()
}

export async function listPermissions() {
  return findAllPermissions()
}

export async function getRole(id) {
  const role = await findRoleById(id)
  if (!role) throw new HttpError(404, 'Role not found.')
  return role
}

export async function createRole(input) {
  const role = validateRole(input)
  if (systemRoles.has(role.name)) throw new HttpError(409, 'That role name is reserved.')
  await validatePermissions(role.permissionCodes)
  try {
    return await insertRole(role)
  } catch (error) {
    translateDuplicate(error)
  }
}

export async function editRole(id, input) {
  const existing = await getRole(id)
  const role = validateRole(input)
  if (systemRoles.has(existing.name) && role.name !== existing.name) {
    throw new HttpError(409, 'Built-in role names cannot be changed.')
  }
  if (existing.name === 'owner' && requiredOwnerPermissions.some((code) => !role.permissionCodes.includes(code))) {
    throw new HttpError(400, 'The built-in owner role must retain every management permission.')
  }
  await validatePermissions(role.permissionCodes)
  try {
    return await updateRoleById(id, role)
  } catch (error) {
    translateDuplicate(error)
  }
}

export async function removeRole(id) {
  const existing = await getRole(id)
  if (systemRoles.has(existing.name)) throw new HttpError(409, 'Built-in roles cannot be deleted.')
  try {
    await deleteRoleById(id)
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
      throw new HttpError(409, 'This role is assigned to a menu item or API credential.')
    }
    throw error
  }
}
