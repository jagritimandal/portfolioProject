import { database } from '../db.js'

export async function createSubmission(submission) {
  await database.execute(
    `INSERT INTO submissions
       (id, type, name, email, message, preferred_times, created_at, owner_email_status, visitor_email_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'pending')`,
    [
      submission.id,
      submission.type,
      submission.name,
      submission.email,
      submission.message ?? null,
      submission.preferredTimes ? JSON.stringify(submission.preferredTimes) : null,
      submission.createdAt,
    ],
  )
  return submission
}

export async function findSubmissionsByType(type) {
  const [rows] = await database.execute(
    `SELECT id, name, email, message, preferred_times AS preferredTimes, created_at AS createdAt,
            owner_email_status AS ownerEmailStatus, visitor_email_status AS visitorEmailStatus,
            owner_email_error AS ownerEmailError, visitor_email_error AS visitorEmailError ` +
      'FROM submissions WHERE type = ? ORDER BY created_at DESC',
    [type],
  )
  // mysql2 decodes MySQL JSON columns already; preferredTimes may legitimately be a string.
  return rows
}

export async function updateSubmissionEmailStatus(id, recipient, status, errorMessage = null) {
  const fields = recipient === 'owner'
    ? ['owner_email_status', 'owner_email_error']
    : ['visitor_email_status', 'visitor_email_error']
  await database.execute(
    `UPDATE submissions SET ${fields[0]} = ?, ${fields[1]} = ? WHERE id = ?`,
    [status, errorMessage ? String(errorMessage).slice(0, 500) : null, id],
  )
}

export async function findSubmissionById(id, type) {
  const [rows] = await database.execute(
    `SELECT id, type, name, email, message, preferred_times AS preferredTimes, created_at AS createdAt,
            owner_email_status AS ownerEmailStatus, visitor_email_status AS visitorEmailStatus
     FROM submissions WHERE id = ? AND type = ? LIMIT 1`,
    [id, type],
  )
  return rows[0] || null
}
