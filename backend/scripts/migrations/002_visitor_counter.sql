USE portfolio_db;

INSERT IGNORE INTO permissions (code, description)
VALUES ('visitors:count', 'Record a deduplicated visitor and read public totals');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT roles.id, permissions.id
FROM roles
CROSS JOIN permissions
WHERE roles.name = 'visitor' AND permissions.code = 'visitors:count';

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT roles.id, permissions.id
FROM roles
CROSS JOIN permissions
WHERE roles.name = 'owner' AND permissions.code = 'visitors:count';

CREATE TABLE IF NOT EXISTS visitor_identities (
  visitor_hash CHAR(64) PRIMARY KEY,
  first_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_counted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  counted_visits INT UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
