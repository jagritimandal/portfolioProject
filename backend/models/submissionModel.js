import { database } from '../db.js'

export async function createSubmission(submission) {
  await database.execute(
    'INSERT INTO submissions (id, type, name, email, message, preferred_times, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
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
    'SELECT id, name, email, message, preferred_times AS preferredTimes, created_at AS createdAt ' +
      'FROM submissions WHERE type = ? ORDER BY created_at DESC',
    [type],
  )
  return rows.map((row) => ({
    ...row,
    ...(typeof row.preferredTimes === 'string'
      ? { preferredTimes: JSON.parse(row.preferredTimes) }
      : {}),
  }))
}
