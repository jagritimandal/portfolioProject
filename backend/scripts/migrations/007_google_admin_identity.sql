USE portfolio_db;

ALTER TABLE users
  ADD COLUMN google_subject VARCHAR(255) NULL UNIQUE AFTER email;
