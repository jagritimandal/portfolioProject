import { checkDatabaseConnection } from '../db.js'

export async function getHealth(_request, response) {
  try {
    await checkDatabaseConnection()
    response.json({ status: 'ok', database: 'connected' })
  } catch {
    response.status(503).json({ status: 'unavailable', database: 'disconnected' })
  }
}
