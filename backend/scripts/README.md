# Database scripts

- Keep every SQL change in its own `migrations/` file with an increasing numeric prefix, such as `004_add_project_status.sql`.
- Do not edit a migration after it has been applied to a database; add a later migration instead.
- Run migrations in order with MySQL Workbench for now. The backend does not yet have an automated migration runner or migration history table.
- Keep startup table checks in `db.js` in sync with the schema migrations.
- Migration `005_admin_users.sql` creates admin account records with hashed-password storage, role assignment, forced password-change state, and login lockout fields. It intentionally does not insert an account or password; create the super-admin through a one-time setup flow.
- Migration `006_auth_sessions.sql` stores only hashes of random session tokens; raw tokens are sent to the browser only in an HTTP-only cookie.
- Migration `007_google_admin_identity.sql` adds a Google subject link to administrator accounts. Apply it to an existing database before enabling Google sign-in; new databases get the column during startup schema creation.
- Migration `008_seed_portfolio_content.sql` copies the current static profile, skills, experience, and resume content into their existing JSON records. It only fills the initial empty values so later content edits remain intact.
- Migration `009_portfolio_seo_content.sql` moves the document title and search description into the profile content record without replacing existing values.
- Migration `010_public_primary_menus.sql` seeds Projects and Services in the public navigation. Active primary menu entries assigned to the visitor role are served to the portfolio frontend from `GET /api/menus`.
- Migration `011_user_account_management.sql` adds the owner-only `users:manage` permission. The dashboard can create team accounts with custom roles and forced temporary-password changes.
- Migration `012_submission_email_delivery_status.sql` stores owner notification and visitor acknowledgement delivery status for contact and meeting submissions. Existing databases must apply this migration before running the updated backend.
- Migration `013_contact_channels.sql` adds optional LinkedIn and WhatsApp contact fields to the profile JSON. Set these values in the owner dashboard; empty values hide the corresponding public links.
- Migration `014_restrict_experience_menu.sql` deactivates the Experience item for the visitor role. The public menu omits it and direct Experience URLs return to Home.
- Migration `015_security_management.sql` adds the `security:manage` permission and the risk register, incident response, and append-only management audit tables. Apply it before using the Security workspace. The owner receives the permission; delegate it only to trusted security administrators.
