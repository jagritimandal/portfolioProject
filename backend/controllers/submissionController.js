import { listSubmissions, submitContact, submitMeetingRequest } from '../services/submissionService.js'

export async function createContact(request, response) {
  const inquiry = await submitContact(request.body)
  response.status(201).json({ message: 'Inquiry received.', id: inquiry.id })
}

export async function createMeetingRequest(request, response) {
  const meeting = await submitMeetingRequest(request.body)
  response.status(201).json({ message: 'Meeting request received.', id: meeting.id })
}

export async function getAdminSubmissions(request, response) {
  response.json(await listSubmissions(request.params.type))
}
