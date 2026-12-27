import { randomUUID } from 'node:crypto'
import { findContentByType } from '../models/contentModel.js'
import { createSubmission, findSubmissionById, findSubmissionsByType, updateSubmissionEmailStatus } from '../models/submissionModel.js'
import { sendEmail } from './emailService.js'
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
  const inquiry = await createSubmission({
    id: randomUUID(),
    type: 'contact',
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  })
  await deliverSubmissionEmails(inquiry)
  return inquiry
}

export async function submitMeetingRequest(input) {
  if (!input || !isText(input.name) || !isText(input.email) || !emailPattern.test(input.email) || !input.preferredTimes) {
    throw new HttpError(400, 'A valid name, email, and preferredTimes are required.')
  }
  const meeting = await createSubmission({
    id: randomUUID(),
    type: 'meetings',
    name: input.name.trim(),
    email: input.email.trim(),
    preferredTimes: input.preferredTimes,
    ...(isText(input.message) ? { message: input.message.trim() } : {}),
    createdAt: new Date().toISOString(),
  })
  await deliverSubmissionEmails(meeting)
  return meeting
}

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]))

function preferredTimesText(value) {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.join(', ')
  return JSON.stringify(value)
}

async function deliverOne(submission, recipient, recipientType, messages) {
  const result = await sendEmail({ to: recipient, ...messages })
  try {
    await updateSubmissionEmailStatus(submission.id, recipientType, result.status, result.error)
  } catch (error) {
    console.error(`Could not store ${recipientType} email status for submission ${submission.id}:`, error.message)
  }
  return result.status
}

async function deliverSubmissionEmails(submission, onlyUnsent = false) {
  const stored = onlyUnsent ? await findSubmissionById(submission.id, submission.type) : submission
  if (!stored) throw new HttpError(404, 'Submission not found.')

  let notificationRecipient = process.env.INQUIRY_NOTIFICATION_EMAIL?.trim()
  if (!notificationRecipient) {
    try {
      const profile = await findContentByType('profile')
      notificationRecipient = typeof profile?.contactEmail === 'string' ? profile.contactEmail.trim() : ''
    } catch (error) {
      console.error('Could not read the inquiry notification recipient:', error.message)
      notificationRecipient = ''
    }
  }

  const details = stored.type === 'meetings'
    ? `Preferred times: ${preferredTimesText(stored.preferredTimes)}\nMessage: ${stored.message || '(not provided)'}`
    : `Message: ${stored.message}`
  const htmlDetails = stored.type === 'meetings'
    ? `<p><strong>Preferred times:</strong> ${escapeHtml(preferredTimesText(stored.preferredTimes))}</p><p><strong>Message:</strong><br>${escapeHtml(stored.message || '(not provided)').replace(/\n/g, '<br>')}</p>`
    : `<p><strong>Message:</strong><br>${escapeHtml(stored.message).replace(/\n/g, '<br>')}</p>`
  const label = stored.type === 'meetings' ? 'meeting request' : 'contact inquiry'
  const ownerMessages = {
    subject: `New ${label} from ${stored.name}`,
    text: `You received a new ${label}.\n\nName: ${stored.name}\nEmail: ${stored.email}\n${details}`,
    html: `<h2>New ${escapeHtml(label)}</h2><p><strong>Name:</strong> ${escapeHtml(stored.name)}<br><strong>Email:</strong> ${escapeHtml(stored.email)}</p>${htmlDetails}`,
    replyTo: stored.email,
  }
  const visitorMessages = {
    subject: stored.type === 'meetings' ? 'We received your meeting request' : 'We received your message',
    text: `Hi ${stored.name},\n\nThank you for reaching out. Your ${label} has been received and will be reviewed.\n\nJagriti Mandal`,
    html: `<p>Hi ${escapeHtml(stored.name)},</p><p>Thank you for reaching out. Your ${escapeHtml(label)} has been received and will be reviewed.</p><p>Jagriti Mandal</p>`,
  }

  const shouldSendOwner = !onlyUnsent || stored.ownerEmailStatus !== 'sent'
  const shouldSendVisitor = !onlyUnsent || stored.visitorEmailStatus !== 'sent'
  const deliveries = []
  if (shouldSendOwner) deliveries.push(deliverOne(stored, notificationRecipient, 'owner', ownerMessages))
  if (shouldSendVisitor) deliveries.push(deliverOne(stored, stored.email, 'visitor', visitorMessages))
  await Promise.all(deliveries)
}

export async function retrySubmissionEmails(id, type) {
  if (!['contact', 'meetings'].includes(type)) throw new HttpError(404, 'Submission type not found.')
  const submission = await findSubmissionById(id, type)
  if (!submission) throw new HttpError(404, 'Submission not found.')
  await deliverSubmissionEmails(submission, true)
  return findSubmissionById(id, type)
}

export async function listSubmissions(type) {
  if (!['contact', 'meetings'].includes(type)) throw new HttpError(404, 'Submission type not found.')
  return findSubmissionsByType(type)
}
