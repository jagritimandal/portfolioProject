USE portfolio_db;

CREATE TABLE IF NOT EXISTS menu_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  menu_key VARCHAR(64) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  href VARCHAR(255) NOT NULL,
  menu_group ENUM('primary', 'footer', 'admin') NOT NULL,
  role_id SMALLINT UNSIGNED NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX menu_group_role_order (menu_group, role_id, sort_order),
  CONSTRAINT fk_menu_items_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.about', 'About', '#about', 'primary', id, 10 FROM roles WHERE name = 'visitor';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.skills', 'Skills', '#skills', 'primary', id, 20 FROM roles WHERE name = 'visitor';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.experience', 'Experience', '#experience', 'primary', id, 30 FROM roles WHERE name = 'visitor';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'primary.contact', 'Contact', '#contact', 'primary', id, 40 FROM roles WHERE name = 'visitor';

INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'footer.home', 'Home', '#home', 'footer', id, 10 FROM roles WHERE name = 'visitor';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'footer.about', 'About', '#about', 'footer', id, 20 FROM roles WHERE name = 'visitor';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'footer.contact', 'Contact', '#contact', 'footer', id, 30 FROM roles WHERE name = 'visitor';

INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'admin.overview', 'Overview', '/admin?tab=overview', 'admin', id, 10 FROM roles WHERE name = 'owner';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'admin.content', 'Portfolio content', '/admin?tab=content', 'admin', id, 20 FROM roles WHERE name = 'owner';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'admin.inquiries', 'Inquiries', '/admin?tab=inquiries', 'admin', id, 30 FROM roles WHERE name = 'owner';
INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
SELECT 'admin.public-site', 'View public site', '/', 'admin', id, 40 FROM roles WHERE name = 'owner';
