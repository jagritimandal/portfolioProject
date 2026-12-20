ALTER TABLE submissions
  ADD COLUMN owner_email_status ENUM('pending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'skipped' AFTER created_at,
  ADD COLUMN visitor_email_status ENUM('pending', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'skipped' AFTER owner_email_status,
  ADD COLUMN owner_email_error VARCHAR(500) NULL AFTER visitor_email_status,
  ADD COLUMN visitor_email_error VARCHAR(500) NULL AFTER owner_email_error;
