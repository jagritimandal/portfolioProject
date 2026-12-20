import { database } from '../db.js'
import { hashPassword } from './authModel.js'

export async function findAllUsers() {
  const [rows] = await database.execute(
    `SELECT u.id, u.username, u.email, u.is_active AS isActive,
            u.must_change_password AS mustChangePassword, u.last_login_at AS lastLoginAt,
            u.created_at AS createdAt, r.id AS roleId, r.name AS roleName
     FROM users u JOIN roles r ON r.id = u.role_id
     ORDER BY u.created_at DESC, u.id DESC`,
  )
  return rows
}

export async function insertEmployeeAccount({ username, email, password, roleId }) {
  const passwordHash = await hashPassword(password)
  const [result] = await database.execute(
    `INSERT INTO users (username, email, password_hash, role_id, must_change_password)
     VALUES (?, ?, ?, ?, TRUE)`,
    [username, email, passwordHash, roleId],
  )
  return result.insertId
}
