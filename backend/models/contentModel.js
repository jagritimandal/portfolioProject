import { database } from '../db.js'

const decode = (value) => (typeof value === 'string' ? JSON.parse(value) : (value ?? null))

export async function findContentByType(type) {
  const [rows] = await database.execute(
    'SELECT data_json FROM portfolio_content WHERE content_type = ?',
    [type],
  )
  return decode(rows[0]?.data_json)
}

export async function findProject(identifier) {
  const projects = await findContentByType('projects')
  return projects.find((project) => project.id === identifier || project.slug === identifier) ?? null
}

export async function saveContent(type, data) {
  await database.execute(
    'INSERT INTO portfolio_content (content_type, data_json) VALUES (?, ?) ' +
      'ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)',
    [type, JSON.stringify(data)],
  )
  return data
}
