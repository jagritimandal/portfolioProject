import { randomUUID } from 'node:crypto'
import { findContentByType, findProject, saveContent } from '../models/contentModel.js'
import { HttpError } from './httpError.js'

export const contentTypes = ['profile', 'skills', 'experience', 'projects', 'services', 'resume']
const collectionTypes = ['skills', 'experience', 'projects', 'services']
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

export function assertContentType(type) {
  if (!contentTypes.includes(type)) throw new HttpError(404, 'Content type not found.')
}

export async function getContent(type) {
  assertContentType(type)
  return findContentByType(type)
}

export async function getProject(identifier) {
  return findProject(identifier)
}

export async function replaceContent(type, value) {
  assertContentType(type)

  if (collectionTypes.includes(type)) {
    if (!Array.isArray(value) || value.some((item) => !isObject(item))) {
      throw new HttpError(400, 'Expected an array of objects.')
    }
    value = value.map((item) => ({ ...item, id: item.id || randomUUID() }))
  } else if (value !== null && !isObject(value)) {
    throw new HttpError(400, 'Expected an object or null.')
  }

  return saveContent(type, value)
}
