USE portfolio_db;

INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.projects', 'Projects', '#projects', 'primary', id, 35 FROM roles WHERE name = 'visitor';

INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.services', 'Services', '#services', 'primary', id, 37 FROM roles WHERE name = 'visitor';
