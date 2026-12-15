# Portfolio API access

## Roles

- `visitor`: anonymous role; public routes allow portfolio reads and contact or meeting submissions.
- `owner`: administrator accounts sign in with a username or email and password. The server issues an eight-hour HTTP-only, same-site session cookie. The first account must change its password before opening the dashboard.

The MySQL RBAC schema uses `roles`, `permissions`, `role_permissions`, `users`, and `auth_sessions`. Startup seeds visitor and owner roles and their permissions. To create the first administrator, set a random `ADMIN_SETUP_TOKEN` of at least 32 characters in `backend/.env`, start the API, then call `POST /api/auth/setup` once with `{ username, email?, password, setupToken }`. Use an initial password of at least 8 characters. The setup endpoint rejects further account creation after the first user exists. The setup token is only needed for this one-time request.

`ADMIN_API_TOKEN` remains available for direct API clients that use bearer authentication. The frontend dashboard uses administrator sessions instead. If configuring the optional bearer token, use a random value of at least 32 characters; the raw value is never stored in MySQL.

The `menu_items` table stores ordered primary, footer, and admin navigation entries associated with a role. Its setup is in the separate `scripts/migrations/003_menu_items.sql` migration. The owner dashboard provides menu and role CRUD screens. Active primary entries assigned to the `visitor` role are returned by the public navigation endpoint and rendered by the portfolio. Apply `scripts/migrations/010_public_primary_menus.sql` to seed Projects and Services for existing databases. Built-in `visitor` and `owner` roles cannot be deleted or renamed; roles referenced by menu items or API credentials cannot be deleted.

The MySQL connection and auth settings are read from `backend/.env`. Set your local MySQL password, `ADMIN_SETUP_TOKEN`, and (for Google sign-in) `GOOGLE_CLIENT_ID` to the same OAuth Client ID used by `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`. Add your development and production website origins to the OAuth client's authorized JavaScript origins. On an existing database, apply `scripts/migrations/007_google_admin_identity.sql` before using Google sign-in. Run `scripts/migrations/008_seed_portfolio_content.sql` and `009_portfolio_seo_content.sql` once to copy the current frontend portfolio content into the database; these seeds only fill initial empty values. Create the `portfolio_db` database before starting the backend. You can run `scripts/migrations/001_initial_schema.sql` in MySQL Workbench to create it. `.env` is ignored by Git. The backend also creates its tables and initial empty portfolio records on startup.

## Routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Backend and MySQL health |
| POST | `/api/auth/setup` | One-time | Create the first super-admin using `ADMIN_SETUP_TOKEN`; provide `{ username, email?, password, setupToken }` |
| POST | `/api/auth/login` | Public | Sign in with `{ identifier, password }`; sets an HTTP-only session cookie |
| POST | `/api/auth/google` | Public | Verify a Google Identity Services credential and sign in an existing admin with the same verified email |
| GET | `/api/auth/session` | Session | Check the current admin session and first-login password-change status |
| POST | `/api/auth/password` | Session | Change password with `{ oldPassword, newPassword }` |
| POST | `/api/auth/logout` | Public | Revoke the current session and clear its cookie |
| GET | `/api/profile` | Visitor | Public profile |
| GET | `/api/menus` | Public | Active primary navigation entries assigned to the visitor role |
| GET | `/api/skills` | Visitor | Skills list |
| GET | `/api/experience` | Visitor | Experience list |
| GET | `/api/projects` | Visitor | Projects list |
| GET | `/api/projects/:id` | Visitor | Project by ID or slug |
| GET | `/api/services` | Visitor | Services list |
| GET | `/api/resume` | Visitor | Resume metadata |
| POST | `/api/contact` | Visitor | Submit `{ name, email, message }` |
| POST | `/api/meeting-requests` | Visitor | Submit `{ name, email, preferredTimes }` |
| POST | `/api/visits` | Visitor | Record a visit with `{ visitorId: "<browser UUID>" }` |
| GET | `/api/visits/count` | Visitor | Return all-time unique browsers and visits counted at most once per 30 days |
| GET | `/api/admin/session` | Owner | Confirm owner access and role |
| GET | `/api/admin/content/:type` | Owner | Read profile, resume, skills, experience, projects, or services |
| POST | `/api/admin/content/:type` | Owner | Replace content object or collection |
| GET | `/api/admin/submissions/contact` | Owner | Read contact inquiries |
| GET | `/api/admin/submissions/meetings` | Owner | Read meeting requests |
| GET | `/api/admin/menus` | Owner (`menus:manage`) | List menu items |
| GET | `/api/admin/menus/:id` | Owner (`menus:manage`) | Read one menu item |
| POST | `/api/admin/menus` | Owner (`menus:manage`) | Create a menu item |
| POST | `/api/admin/menus/:id/update` | Owner (`menus:manage`) | Update a menu item |
| POST | `/api/admin/menus/:id/delete` | Owner (`menus:manage`) | Delete a menu item |
| GET | `/api/admin/roles` | Owner (`roles:manage`) | List roles and assigned permissions |
| GET | `/api/admin/roles/permissions` | Owner (`roles:manage`) | List assignable permissions |
| GET | `/api/admin/roles/:id` | Owner (`roles:manage`) | Read one role |
| POST | `/api/admin/roles` | Owner (`roles:manage`) | Create a role and assign permissions |
| POST | `/api/admin/roles/:id/update` | Owner (`roles:manage`) | Update a role and its permissions |
| POST | `/api/admin/roles/:id/delete` | Owner (`roles:manage`) | Delete a role if unused and not built in |

## Current limitation

The backend connects to a local MySQL instance. Email delivery, AI, inquiry spam controls, and database backups are not implemented yet. The login applies a per-account lock after five failed attempts; deployment should also add network-level rate limiting. The visitor API hashes client-provided browser UUIDs and filters common bot user agents. The frontend stores the random browser UUID in local storage; disclose this identifier in the site's privacy information. The local SQLite file from the earlier setup is retained but is no longer read or updated. The development script runs without Node's watch mode because this Windows environment blocks its child-process spawn.

## Backend organization

- `models/`: MySQL reads and writes.
- `services/`: validation and portfolio or submission rules.
- `controllers/`: HTTP request and response handling.
- `routes/`: API paths and role protection.
- `middleware/`: visitor role assignment, permission checks, and shared error responses.
- `scripts/migrations/`: versioned SQL changes for database setup and future schema updates.
