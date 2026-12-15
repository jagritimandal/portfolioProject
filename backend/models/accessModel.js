import { createHash, randomUUID } from 'node:crypto'
import { database } from '../db.js'

const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export async function syncOwnerCredential(token) {
  if (!token || token.length < 32 || token.startsWith('replace-with-')) return
  await database.execute(
    `INSERT INTO api_credentials (id, label, token_sha256, role_id)
     SELECT ?, 'local-owner', ?, id FROM roles WHERE name = 'owner'
     ON DUPLICATE KEY UPDATE token_sha256 = VALUES(token_sha256), role_id = VALUES(role_id)`,
    [randomUUID(), hashToken(token)],
  )
}

export async function findCredentialByToken(token) {
  const [rows] = await database.execute(
    `SELECT roles.name AS role, GROUP_CONCAT(permissions.code SEPARATOR ',') AS permission_codes
     FROM api_credentials
     JOIN roles ON roles.id = api_credentials.role_id
     LEFT JOIN role_permissions ON role_permissions.role_id = roles.id
     LEFT JOIN permissions ON permissions.id = role_permissions.permission_id
     WHERE api_credentials.token_sha256 = ?
     GROUP BY roles.name`,
    [hashToken(token)],
  )
  if (!rows[0]) return null
  return {
    role: rows[0].role,
    permissions: rows[0].permission_codes ? rows[0].permission_codes.split(',') : [],
  }
}
