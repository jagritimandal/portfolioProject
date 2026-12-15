# Database scripts

- Keep every SQL change in its own `migrations/` file with an increasing numeric prefix, such as `004_add_project_status.sql`.
- Do not edit a migration after it has been applied to a database; add a later migration instead.
- Run migrations in order with MySQL Workbench for now. The backend does not yet have an automated migration runner or migration history table.
- Keep startup table checks in `db.js` in sync with the schema migrations.
- Migration `005_admin_users.sql` creates admin account records with hashed-password storage, role assignment, forced password-change state, and login lockout fields. It intentionally does not insert an account or password; create the super-admin through a one-time setup flow.
- Migration `006_auth_sessions.sql` stores only hashes of random session tokens; raw tokens are sent to the browser only in an HTTP-only cookie.
