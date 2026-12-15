import { database } from '../db.js'

const menuSelect = `
  SELECT m.id, m.menu_key AS menuKey, m.label, m.href, m.menu_group AS menuGroup,
         m.role_id AS roleId, r.name AS roleName, m.sort_order AS sortOrder,
         m.is_active AS isActive
  FROM menu_items m JOIN roles r ON r.id = m.role_id
`

export async function findAllMenuItems() {
  const [rows] = await database.execute(`${menuSelect} ORDER BY m.menu_group, m.sort_order, m.id`)
  return rows
}

export async function findPublicPrimaryMenuItems() {
  const [rows] = await database.execute(
    `${menuSelect} WHERE m.menu_group = 'primary' AND m.is_active = TRUE AND r.name = 'visitor' ORDER BY m.sort_order, m.id`,
  )
  return rows
}

export async function findMenuItemById(id) {
  const [rows] = await database.execute(`${menuSelect} WHERE m.id = ?`, [id])
  return rows[0] ?? null
}

export async function insertMenuItem(item) {
  const [result] = await database.execute(
    `INSERT INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [item.menuKey, item.label, item.href, item.menuGroup, item.roleId, item.sortOrder, item.isActive],
  )
  return findMenuItemById(result.insertId)
}

export async function updateMenuItemById(id, item) {
  if (!await findMenuItemById(id)) return null
  const [result] = await database.execute(
    `UPDATE menu_items SET menu_key = ?, label = ?, href = ?, menu_group = ?,
       role_id = ?, sort_order = ?, is_active = ? WHERE id = ?`,
    [item.menuKey, item.label, item.href, item.menuGroup, item.roleId, item.sortOrder, item.isActive, id],
  )
  return findMenuItemById(id)
}

export async function deleteMenuItemById(id) {
  const [result] = await database.execute('DELETE FROM menu_items WHERE id = ?', [id])
  return result.affectedRows > 0
}
