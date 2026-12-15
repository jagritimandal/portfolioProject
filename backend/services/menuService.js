import {
  deleteMenuItemById,
  findAllMenuItems,
  findMenuItemById,
  findPublicPrimaryMenuItems,
  insertMenuItem,
  updateMenuItemById,
} from '../models/menuModel.js'
import { findRoleById } from '../models/roleModel.js'
import { HttpError } from './httpError.js'

const groups = new Set(['primary', 'footer', 'admin'])
const menuKeyPattern = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/
const safeHref = (href) => (href.startsWith('/') && !href.startsWith('//')) || href.startsWith('#') || /^https:\/\//i.test(href)

function validateMenuItem(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'A menu item object is required.')
  }
  if (typeof input.menuKey !== 'string' || input.menuKey.length > 64 || !menuKeyPattern.test(input.menuKey)) {
    throw new HttpError(400, 'menuKey must contain lowercase letters, numbers, periods, or hyphens.')
  }
  if (typeof input.label !== 'string' || !input.label.trim() || input.label.length > 100) {
    throw new HttpError(400, 'A menu label of 1–100 characters is required.')
  }
  if (typeof input.href !== 'string' || input.href.length > 255 || !safeHref(input.href)) {
    throw new HttpError(400, 'href must be a local path, page anchor, or HTTPS URL.')
  }
  if (!groups.has(input.menuGroup)) throw new HttpError(400, 'menuGroup must be primary, footer, or admin.')
  if (!Number.isInteger(Number(input.roleId)) || Number(input.roleId) < 1) {
    throw new HttpError(400, 'A valid roleId is required.')
  }
  if (!Number.isInteger(Number(input.sortOrder)) || Number(input.sortOrder) < 0 || Number(input.sortOrder) > 65535) {
    throw new HttpError(400, 'sortOrder must be an integer between 0 and 65535.')
  }
  if (typeof input.isActive !== 'boolean') throw new HttpError(400, 'isActive must be a boolean.')
  return {
    menuKey: input.menuKey,
    label: input.label.trim(),
    href: input.href,
    menuGroup: input.menuGroup,
    roleId: Number(input.roleId),
    sortOrder: Number(input.sortOrder),
    isActive: input.isActive,
  }
}

function translateDuplicate(error) {
  if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'A menu item with that key already exists.')
  throw error
}

async function validateRole(roleId) {
  if (!await findRoleById(roleId)) throw new HttpError(400, 'roleId does not match an existing role.')
}

export async function listMenuItems() {
  return findAllMenuItems()
}

export async function listPublicPrimaryMenuItems() {
  return findPublicPrimaryMenuItems()
}

export async function getMenuItem(id) {
  const item = await findMenuItemById(id)
  if (!item) throw new HttpError(404, 'Menu item not found.')
  return item
}

export async function createMenuItem(input) {
  const item = validateMenuItem(input)
  await validateRole(item.roleId)
  try {
    return await insertMenuItem(item)
  } catch (error) {
    translateDuplicate(error)
  }
}

export async function editMenuItem(id, input) {
  await getMenuItem(id)
  const item = validateMenuItem(input)
  await validateRole(item.roleId)
  try {
    return await updateMenuItemById(id, item)
  } catch (error) {
    translateDuplicate(error)
  }
}

export async function removeMenuItem(id) {
  await getMenuItem(id)
  await deleteMenuItemById(id)
}
