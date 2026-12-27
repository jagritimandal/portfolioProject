import { randomUUID } from 'node:crypto'
import { database } from '../db.js'

export async function listRisks() {
  const [rows] = await database.execute('SELECT id, title, description, asset, likelihood, impact, status, owner, treatment, review_due_at AS reviewDueAt, created_at AS createdAt, updated_at AS updatedAt FROM security_risks ORDER BY FIELD(status, \'open\', \'mitigating\', \'accepted\', \'closed\'), updated_at DESC')
  return rows
}

export async function createRisk(item) {
  const id = randomUUID()
  await database.execute('INSERT INTO security_risks (id, title, description, asset, likelihood, impact, status, owner, treatment, review_due_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [id, item.title, item.description, item.asset, item.likelihood, item.impact, item.status, item.owner || null, item.treatment, item.reviewDueAt || null])
  await recordAudit(item.actorId, 'risk.created', 'security_risk', id, { title: item.title, likelihood: item.likelihood, impact: item.impact })
  return id
}

export async function updateRisk(id, item) {
  const [result] = await database.execute('UPDATE security_risks SET title = ?, description = ?, asset = ?, likelihood = ?, impact = ?, status = ?, owner = ?, treatment = ?, review_due_at = ? WHERE id = ?', [item.title, item.description, item.asset, item.likelihood, item.impact, item.status, item.owner || null, item.treatment, item.reviewDueAt || null, id])
  if (result.affectedRows) await recordAudit(item.actorId, 'risk.updated', 'security_risk', id, { title: item.title, status: item.status })
  return result.affectedRows > 0
}

export async function listIncidents() {
  const [rows] = await database.execute('SELECT id, title, summary, severity, status, detected_at AS detectedAt, resolved_at AS resolvedAt, created_at AS createdAt, updated_at AS updatedAt FROM security_incidents ORDER BY FIELD(status, \'open\', \'investigating\', \'contained\', \'resolved\'), detected_at DESC')
  return rows
}

export async function createIncident(item) {
  const id = randomUUID()
  await database.execute('INSERT INTO security_incidents (id, title, summary, severity, status, detected_at) VALUES (?, ?, ?, ?, ?, ?)', [id, item.title, item.summary, item.severity, item.status, item.detectedAt || new Date()])
  await recordAudit(item.actorId, 'incident.created', 'security_incident', id, { title: item.title, severity: item.severity })
  return id
}

export async function updateIncident(id, item) {
  const resolvedAt = item.status === 'resolved' ? new Date() : null
  const [result] = await database.execute('UPDATE security_incidents SET title = ?, summary = ?, severity = ?, status = ?, resolved_at = ? WHERE id = ?', [item.title, item.summary, item.severity, item.status, resolvedAt, id])
  if (result.affectedRows) await recordAudit(item.actorId, 'incident.updated', 'security_incident', id, { title: item.title, status: item.status })
  return result.affectedRows > 0
}

export async function recordAudit(actorId, action, resourceType, resourceId, details = {}) {
  await database.execute('INSERT INTO security_audit_events (actor_user_id, action, resource_type, resource_id, details_json) VALUES (?, ?, ?, ?, ?)', [actorId || null, action, resourceType, resourceId, JSON.stringify(details)])
}

export async function listAuditEvents(limit = 100) {
  const [rows] = await database.execute('SELECT e.id, e.action, e.resource_type AS resourceType, e.resource_id AS resourceId, e.details_json AS details, e.created_at AS createdAt, u.username AS actor FROM security_audit_events e LEFT JOIN users u ON u.id = e.actor_user_id ORDER BY e.id DESC LIMIT ?', [limit])
  return rows.map((row) => ({
    ...row,
    details: typeof row.details === 'string' ? JSON.parse(row.details || '{}') : (row.details || {}),
  }))
}
