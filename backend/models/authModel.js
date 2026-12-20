import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { database } from '../db.js'

const scrypt = promisify(scryptCallback)
const SESSION_HOURS = 8
const MAX_LOGIN_ATTEMPTS = 5
const LOCK_MINUTES = 15
const DUMMY_SALT = 'portfolio-auth-dummy-salt'

const digest = (value) => createHash('sha256').update(value).digest('hex')

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const key = await scrypt(password, salt, 64)
  return `scrypt$${salt}$${key.toString('hex')}`
}

export async function verifyPassword(password, storedHash) {
  const [algorithm, salt, expectedHex] = String(storedHash || '').split('$')
  if (algorithm !== 'scrypt' || !salt || !/^[a-f\d]{128}$/i.test(expectedHex || '')) return false
  const actual = await scrypt(password, salt, 64)
  const expected = Buffer.from(expectedHex, 'hex')
  return timingSafeEqual(actual, expected)
}

export async function verifyUnknownUserPassword(password) {
  await scrypt(password, DUMMY_SALT, 64)
}

export async function countUsers() {
  const [rows] = await database.execute('SELECT COUNT(*) AS count FROM users')
  return Number(rows[0].count)
}

export async function countOwnerAccounts() {
  const [rows] = await database.execute(
    `SELECT COUNT(*) AS count FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'owner'`,
  )
  return Number(rows[0].count)
}

export async function createSuperAdmin({ username, email, password }) {
  const passwordHash = await hashPassword(password)
  const connection = await database.getConnection()
  try {
    const [locks] = await connection.execute("SELECT GET_LOCK('portfolio_super_admin_setup', 10) AS acquired")
    if (Number(locks[0].acquired) !== 1) throw new Error('Could not acquire administrator setup lock.')
    const [counts] = await connection.execute('SELECT COUNT(*) AS count FROM users')
    if (Number(counts[0].count)) return null
    const [result] = await connection.execute(
      `INSERT INTO users (username, email, password_hash, role_id, must_change_password)
       SELECT ?, ?, ?, id, TRUE FROM roles WHERE name = 'owner'`,
      [username, email || null, passwordHash],
    )
    if (!result.affectedRows) throw new Error('Owner role is missing.')
    return { id: result.insertId, username, email: email || null, mustChangePassword: true }
  } finally {
    try { await connection.execute("SELECT RELEASE_LOCK('portfolio_super_admin_setup')") } catch {}
    connection.release()
  }
}

export async function createVisitorAccount({ email, password }) {
  const username = `visitor_${randomUUID().replaceAll('-', '')}`
  const passwordHash = await hashPassword(password)
  const [result] = await database.execute(
    `INSERT INTO users (username, email, password_hash, role_id, must_change_password)
     SELECT ?, ?, ?, id, FALSE FROM roles WHERE name = 'visitor'`,
    [username, email, passwordHash],
  )
  if (!result.affectedRows) throw new Error('Visitor role is missing.')
  return { id: result.insertId, username, email, role: 'visitor' }
}

export async function findUserForLogin(identifier) {
  const [rows] = await database.execute(
    `SELECT u.id, u.username, u.email, u.password_hash, u.is_active, u.must_change_password,
            u.failed_login_attempts, u.locked_until, r.name AS role
     FROM users u JOIN roles r ON r.id = u.role_id
     WHERE u.username = ? OR u.email = ? LIMIT 1`,
    [identifier, identifier],
  )
  return rows[0] || null
}

export async function linkGoogleIdentity({ subject, email }) {
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute(
      `SELECT u.id, u.username, u.email, u.google_subject, u.is_active, u.must_change_password,
              r.name AS role
       FROM users u JOIN roles r ON r.id = u.role_id
       WHERE u.email = ? LIMIT 1 FOR UPDATE`,
      [email],
    )
    const user = rows[0]
    if (!user || !user.is_active || (user.google_subject && user.google_subject !== subject)) {
      await connection.rollback()
      return null
    }
    if (!user.google_subject) {
      await connection.execute('UPDATE users SET google_subject = ? WHERE id = ?', [subject, user.id])
    }
    await connection.commit()
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      mustChangePassword: Boolean(user.must_change_password),
    }
  } catch (error) {
    await connection.rollback()
    if (error.code === 'ER_DUP_ENTRY') return null
    throw error
  } finally {
    connection.release()
  }
}

export async function recordLoginFailure(user) {
  const attempts = Number(user.failed_login_attempts) + 1
  const shouldLock = attempts >= MAX_LOGIN_ATTEMPTS
  await database.execute(
    `UPDATE users SET failed_login_attempts = ?, locked_until = IF(?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE), locked_until)
     WHERE id = ?`,
    [shouldLock ? 0 : attempts, shouldLock, LOCK_MINUTES, user.id],
  )
}

export async function recordLoginSuccess(userId) {
  await database.execute(
    'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = UTC_TIMESTAMP() WHERE id = ?',
    [userId],
  )
}

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000)
  await database.execute('DELETE FROM auth_sessions WHERE expires_at <= UTC_TIMESTAMP() OR revoked_at IS NOT NULL')
  await database.execute(
    'INSERT INTO auth_sessions (id, user_id, token_sha256, expires_at) VALUES (?, ?, ?, ?)',
    [randomUUID(), userId, digest(token), expiresAt],
  )
  return { token, expiresAt }
}

export async function findSession(token) {
  const [rows] = await database.execute(
    `SELECT u.id, u.username, u.email, u.must_change_password, r.name AS role,
            GROUP_CONCAT(p.code ORDER BY p.code SEPARATOR ',') AS permission_codes
     FROM auth_sessions s
     JOIN users u ON u.id = s.user_id AND u.is_active = TRUE
     JOIN roles r ON r.id = u.role_id
     LEFT JOIN role_permissions rp ON rp.role_id = r.id
     LEFT JOIN permissions p ON p.id = rp.permission_id
     WHERE s.token_sha256 = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP()
     GROUP BY u.id, r.name`,
    [digest(token)],
  )
  const row = rows[0]
  if (!row) return null
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    mustChangePassword: Boolean(row.must_change_password),
    permissions: row.permission_codes ? row.permission_codes.split(',') : [],
  }
}

export async function revokeSession(token) {
  await database.execute('UPDATE auth_sessions SET revoked_at = UTC_TIMESTAMP() WHERE token_sha256 = ? AND revoked_at IS NULL', [digest(token)])
}

export async function changeUserPassword(userId, oldPassword, newPassword) {
  const [rows] = await database.execute('SELECT password_hash FROM users WHERE id = ? AND is_active = TRUE', [userId])
  if (!rows[0] || !await verifyPassword(oldPassword, rows[0].password_hash)) return false
  const passwordHash = await hashPassword(newPassword)
  await database.execute(
    'UPDATE users SET password_hash = ?, must_change_password = FALSE, failed_login_attempts = 0, locked_until = NULL WHERE id = ?',
    [passwordHash, userId],
  )
  return true
}

export { MAX_LOGIN_ATTEMPTS }
