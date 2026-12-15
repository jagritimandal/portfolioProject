import { createHash } from 'node:crypto'
import { getVisitorTotals, recordVisitorHash } from '../models/visitorModel.js'
import { HttpError } from './httpError.js'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const botPattern = /bot|crawler|spider|slurp|headless|preview|monitoring/i

export async function countVisitor(visitorId, userAgent = '') {
  if (botPattern.test(userAgent)) return { ignored: true }
  if (typeof visitorId !== 'string' || !uuidPattern.test(visitorId)) {
    throw new HttpError(400, 'visitorId must be a valid UUID.')
  }

  const visitorHash = createHash('sha256').update(visitorId.toLowerCase()).digest('hex')
  await recordVisitorHash(visitorHash)
  return { ignored: false }
}

export async function readVisitorTotals() {
  return getVisitorTotals()
}
