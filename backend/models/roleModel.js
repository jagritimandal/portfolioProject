import { database } from '../db.js'

const roleSelect = `
  SELECT r.id, r.name, r.description,
         GROUP_CONCAT(p.code ORDER BY p.code SEPARATOR ',') AS permission_codes
  FROM roles r
  LEFT JOIN role_permissions rp ON rp.role_id = r.id
  LEFT JOIN permissions p ON p.id = rp.permission_id
`

function mapRole(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    permissionCodes: row.permission_codes ? row.permission_codes.split(',') : [],
  }
}

async function insertRolePermissions(connection, roleId, permissionCodes) {
  for (const code of permissionCodes) {
    await connection.execute(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT ?, id FROM permissions WHERE code = ?`,
      [roleId, code],
    )
  }
}

export async function findAllRoles() {
  const [rows] = await database.execute(`${roleSelect} GROUP BY r.id ORDER BY r.id`)
  return rows.map(mapRole)
}

export async function findRoleById(id) {
  const [rows] = await database.execute(`${roleSelect} WHERE r.id = ? GROUP BY r.id`, [id])
  return mapRole(rows[0])
}

export async function findRoleByName(name) {
  const [rows] = await database.execute('SELECT id, name, description FROM roles WHERE name = ?', [name])
  return rows[0] ?? null
}

export async function findAllPermissions() {
  const [rows] = await database.execute('SELECT code, description FROM permissions ORDER BY code')
  return rows
}

export async function insertRole({ name, description, permissionCodes }) {
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    const [result] = await connection.execute(
      'INSERT INTO roles (name, description) VALUES (?, ?)',
      [name, description],
    )
    await insertRolePermissions(connection, result.insertId, permissionCodes)
    await connection.commit()
    return findRoleById(result.insertId)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export async function updateRoleById(id, { name, description, permissionCodes }) {
  if (!await findRoleById(id)) return null
  const connection = await database.getConnection()
  try {
    await connection.beginTransaction()
    const [result] = await connection.execute(
      'UPDATE roles SET name = ?, description = ? WHERE id = ?',
      [name, description, id],
    )
    await connection.execute('DELETE FROM role_permissions WHERE role_id = ?', [id])
    await insertRolePermissions(connection, id, permissionCodes)
    await connection.commit()
    return findRoleById(id)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export async function deleteRoleById(id) {
  const [result] = await database.execute('DELETE FROM roles WHERE id = ?', [id])
  return result.affectedRows > 0
}
