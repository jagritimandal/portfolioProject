USE portfolio_db;

INSERT IGNORE INTO permissions (code, description)
VALUES ('users:manage', 'Create employee accounts and assign non-owner roles');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'owner' AND p.code = 'users:manage';
