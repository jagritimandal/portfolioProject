import { randomUUID } from 'node:crypto'
import { createSubmission, findSubmissionsByType } from '../models/submissionModel.js'
import { HttpError } from './httpError.js'

const isText = (value) => typeof value === 'string' && value.trim().length > 0
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateContact(input) {
  if (!input || !isText(input.name) || !isText(input.email) || !emailPattern.test(input.email) || !isText(input.message)) {
    throw new HttpError(400, 'A valid name, email, and message are required.')
  }
}

export async function submitContact(input) {
  validateContact(input)
  return createSubmission({
    id: randomUUID(),
    type: 'contact',
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  })
}

export async function submitMeetingRequest(input) {
  if (!input || !isText(input.name) || !isText(input.email) || !emailPattern.test(input.email) || !input.preferredTimes) {
    throw new HttpError(400, 'A valid name, email, and preferredTimes are required.')
  }
  return createSubmission({
    id: randomUUID(),
    type: 'meetings',
    name: input.name.trim(),
    email: input.email.trim(),
    preferredTimes: input.preferredTimes,
    ...(isText(input.message) ? { message: input.message.trim() } : {}),
    createdAt: new Date().toISOString(),
  })
}

export async function listSubmissions(type) {
  if (!['contact', 'meetings'].includes(type)) throw new HttpError(404, 'Submission type not found.')
  return findSubmissionsByType(type)
}
