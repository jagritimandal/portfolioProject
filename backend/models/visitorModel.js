import { database } from '../db.js'

export async function recordVisitorHash(visitorHash) {
  await database.execute(
    `INSERT INTO visitor_identities (visitor_hash) VALUES (?)
     ON DUPLICATE KEY UPDATE
       counted_visits = counted_visits + (last_counted_at <= UTC_TIMESTAMP(3) - INTERVAL 30 DAY),
       last_counted_at = IF(last_counted_at <= UTC_TIMESTAMP(3) - INTERVAL 30 DAY, UTC_TIMESTAMP(3), last_counted_at),
       last_seen_at = UTC_TIMESTAMP(3)`,
    [visitorHash],
  )
}

export async function getVisitorTotals() {
  const [rows] = await database.execute(
    `SELECT COUNT(*) AS uniqueVisitors, COALESCE(SUM(counted_visits), 0) AS countedVisits
     FROM visitor_identities`,
  )
  return {
    uniqueVisitors: Number(rows[0].uniqueVisitors),
    countedVisits: Number(rows[0].countedVisits),
  }
}
