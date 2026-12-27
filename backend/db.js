import mysql from 'mysql2/promise'

export const database = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'portfolio_db',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  timezone: 'Z',
  charset: 'utf8mb4',
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined,
})

const contentTypes = ['profile', 'skills', 'experience', 'projects', 'services', 'resume']

export async function initializeDatabase() {
  await database.execute(`
    CREATE TABLE IF NOT EXISTS roles (
      id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(40) NOT NULL UNIQUE,
      description VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS permissions (
      id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(80) NOT NULL UNIQUE,
      description VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id SMALLINT UNSIGNED NOT NULL,
      permission_id SMALLINT UNSIGNED NOT NULL,
      PRIMARY KEY (role_id, permission_id),
      CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
      CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS api_credentials (
      id CHAR(36) PRIMARY KEY,
      label VARCHAR(80) NOT NULL UNIQUE,
      token_sha256 CHAR(64) NOT NULL UNIQUE,
      role_id SMALLINT UNSIGNED NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_api_credentials_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(64) NOT NULL UNIQUE,
      email VARCHAR(320) NULL UNIQUE,
      google_subject VARCHAR(255) NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role_id SMALLINT UNSIGNED NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
      failed_login_attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
      locked_until DATETIME NULL,
      last_login_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX users_role_active (role_id, is_active),
      CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id CHAR(36) NOT NULL PRIMARY KEY,
      user_id INT UNSIGNED NOT NULL,
      token_sha256 CHAR(64) NOT NULL UNIQUE,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      revoked_at DATETIME NULL,
      INDEX auth_sessions_user_expiry (user_id, expires_at),
      CONSTRAINT fk_auth_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)

  await database.execute(`
    INSERT IGNORE INTO roles (name, description) VALUES
      ('visitor', 'Anonymous public portfolio visitor'),
      ('owner', 'Portfolio owner with content and submission management access')
  `)
  await database.execute(`
    INSERT IGNORE INTO permissions (code, description) VALUES
      ('portfolio:read', 'Read public portfolio information'),
      ('inquiry:create', 'Submit contact and meeting requests'),
      ('visitors:count', 'Record a deduplicated visitor and read public totals'),
      ('users:manage', 'Create employee accounts and assign non-owner roles'),
      ('roles:manage', 'Create and manage portfolio roles'),
      ('menus:manage', 'Create and manage navigation menu items'),
      ('content:manage', 'Create and update portfolio content'),
      ('submissions:read', 'Read private contact and meeting requests')
  `)
  await database.execute(`
    INSERT IGNORE INTO role_permissions (role_id, permission_id)
    SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
    WHERE r.name = 'visitor' AND p.code IN ('portfolio:read', 'inquiry:create', 'visitors:count')
  `)
  await database.execute(`
    INSERT IGNORE INTO role_permissions (role_id, permission_id)
    SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
    WHERE r.name = 'owner'
  `)
  const menuItems = [
    ['primary.about', 'About', '#about', 'primary', 10, 'visitor'],
    ['primary.skills', 'Skills', '#skills', 'primary', 20, 'visitor'],
    ['primary.experience', 'Experience', '#experience', 'primary', 30, 'visitor'],
    ['primary.contact', 'Contact', '#contact', 'primary', 40, 'visitor'],
    ['footer.home', 'Home', '#home', 'footer', 10, 'visitor'],
    ['footer.about', 'About', '#about', 'footer', 20, 'visitor'],
    ['footer.contact', 'Contact', '#contact', 'footer', 30, 'visitor'],
    ['admin.overview', 'Overview', '/admin?tab=overview', 'admin', 10, 'owner'],
    ['admin.content', 'Portfolio content', '/admin?tab=content', 'admin', 20, 'owner'],
    ['admin.inquiries', 'Inquiries', '/admin?tab=inquiries', 'admin', 30, 'owner'],
    ['admin.public-site', 'View public site', '/', 'admin', 40, 'owner'],
  ]
  for (const menuItem of menuItems) {
    await database.execute(
      `INSERT IGNORE INTO menu_items (menu_key, label, href, menu_group, role_id, sort_order)
       SELECT ?, ?, ?, ?, id, ? FROM roles WHERE name = ?`,
      menuItem,
    )
  }

  await database.execute(`
    CREATE TABLE IF NOT EXISTS portfolio_content (
      content_type VARCHAR(40) PRIMARY KEY,
      data_json JSON NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS submissions (
      id CHAR(36) PRIMARY KEY,
      type ENUM('contact', 'meetings') NOT NULL,
      name VARCHAR(200) NOT NULL,
      email VARCHAR(320) NOT NULL,
      message TEXT NULL,
      preferred_times JSON NULL,
      created_at CHAR(24) NOT NULL,
      owner_email_status ENUM('pending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'skipped',
      visitor_email_status ENUM('pending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'skipped',
      owner_email_error VARCHAR(500) NULL,
      visitor_email_error VARCHAR(500) NULL,
      INDEX submissions_type_created_at (type, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)
  await database.execute(`
    CREATE TABLE IF NOT EXISTS visitor_identities (
      visitor_hash CHAR(64) PRIMARY KEY,
      first_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      last_counted_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      counted_visits INT UNSIGNED NOT NULL DEFAULT 1
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `)

  for (const type of contentTypes) {
    const initialValue = type === 'profile' || type === 'resume' ? null : []
    await database.execute(
      'INSERT IGNORE INTO portfolio_content (content_type, data_json) VALUES (?, ?)',
      [type, JSON.stringify(initialValue)],
    )
  }
}

export async function checkDatabaseConnection() {
  await database.execute('SELECT 1')
}
