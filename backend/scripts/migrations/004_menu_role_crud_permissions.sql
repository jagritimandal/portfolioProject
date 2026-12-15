USE portfolio_db;

INSERT IGNORE INTO permissions (code, description) VALUES
  ('roles:manage', 'Create and manage portfolio roles'),
  ('menus:manage', 'Create and manage navigation menu items');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT roles.id, permissions.id
FROM roles
CROSS JOIN permissions
WHERE roles.name = 'owner'
  AND permissions.code IN ('roles:manage', 'menus:manage');
