import { HttpError } from '../services/httpError.js'
import * as security from '../models/securityModel.js'

const riskStatuses = new Set(['open', 'mitigating', 'accepted', 'closed'])
const incidentStatuses = new Set(['open', 'investigating', 'contained', 'resolved'])
const severities = new Set(['low', 'medium', 'high', 'critical'])

function text(value, max, field, required = true) {
  if (typeof value !== 'string') {
    if (!required && (value === undefined || value === null || value === '')) return ''
    throw new HttpError(400, `${field} must be text.`)
  }
  const result = value.trim()
  if ((required && !result) || result.length > max) throw new HttpError(400, `${field} is required and must be at most ${max} characters.`)
  return result
}

function riskInput(body, actorId) {
  const likelihood = Number(body.likelihood)
  const impact = Number(body.impact)
  if (!Number.isInteger(likelihood) || likelihood < 1 || likelihood > 5 || !Number.isInteger(impact) || impact < 1 || impact > 5) throw new HttpError(400, 'Likelihood and impact must be integers from 1 to 5.')
  const status = body.status || 'open'
  if (!riskStatuses.has(status)) throw new HttpError(400, 'Risk status is invalid.')
  const due = body.reviewDueAt ? new Date(body.reviewDueAt) : null
  if (body.reviewDueAt && Number.isNaN(due.valueOf())) throw new HttpError(400, 'Review date is invalid.')
  return { actorId, title: text(body.title, 160, 'Title'), description: text(body.description, 4000, 'Description'), asset: text(body.asset, 160, 'Asset'), likelihood, impact, status, owner: text(body.owner, 120, 'Owner', false), treatment: text(body.treatment, 4000, 'Treatment'), reviewDueAt: due }
}

function incidentInput(body, actorId) {
  const severity = body.severity || 'medium'
  const status = body.status || 'open'
  if (!severities.has(severity) || !incidentStatuses.has(status)) throw new HttpError(400, 'Incident severity or status is invalid.')
  return { actorId, title: text(body.title, 160, 'Title'), summary: text(body.summary, 4000, 'Summary'), severity, status, detectedAt: body.detectedAt }
}

export async function getRisks(_request, response) { response.json(await security.listRisks()) }
export async function addRisk(request, response) {
  const id = await security.createRisk(riskInput(request.body || {}, request.authUser?.id))
  response.status(201).json({ id })
}
export async function editRisk(request, response) {
  const updated = await security.updateRisk(request.params.id, riskInput(request.body || {}, request.authUser?.id))
  if (!updated) throw new HttpError(404, 'Risk was not found.')
  response.json({ updated: true })
}
export async function getIncidents(_request, response) { response.json(await security.listIncidents()) }
export async function addIncident(request, response) {
  const id = await security.createIncident(incidentInput(request.body || {}, request.authUser?.id))
  response.status(201).json({ id })
}
export async function editIncident(request, response) {
  const updated = await security.updateIncident(request.params.id, incidentInput(request.body || {}, request.authUser?.id))
  if (!updated) throw new HttpError(404, 'Incident was not found.')
  response.json({ updated: true })
}
export async function getAuditEvents(_request, response) { response.json(await security.listAuditEvents()) }
