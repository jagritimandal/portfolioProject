# Portfolio API access

## Roles

- `visitor`: anonymous role; public routes allow portfolio reads and contact or meeting submissions.
- `owner`: the `ADMIN_API_TOKEN` is stored as a SHA-256 hash in `api_credentials` and resolves to the owner role; the owner can manage content and read private submissions.

The MySQL RBAC schema uses `roles`, `permissions`, `role_permissions`, and `api_credentials`. Startup seeds visitor and owner roles and their permissions. It syncs the configured owner token hash; the raw token is never stored in MySQL. Replace the sample token with a random value at least 32 characters long. A sample token is rejected and disables owner routes.

The `menu_items` table stores ordered primary, footer, and admin navigation entries associated with a role. Its setup is in the separate `scripts/migrations/003_menu_items.sql` migration. The owner dashboard provides menu and role CRUD screens. Built-in `visitor` and `owner` roles cannot be deleted or renamed; roles referenced by menu items or API credentials cannot be deleted.

The owner token and MySQL connection are read from the backend environment. Copy `.env.example` to `.env`, set your local MySQL password and a long random owner token, and create the `portfolio_db` database before starting the backend. You can run `scripts/migrations/001_initial_schema.sql` in MySQL Workbench to create it. `.env` is ignored by Git. The backend also creates its tables and initial empty portfolio records on startup.

## Routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Backend and MySQL health |
| POST | `/api/auth/setup` | One-time | Create the first super-admin using `ADMIN_SETUP_TOKEN`; provide `{ username, email?, password, setupToken }` |
| POST | `/api/auth/login` | Public | Sign in with `{ identifier, password }`; sets an HTTP-only session cookie |
| GET | `/api/auth/session` | Session | Check the current admin session and first-login password-change status |
| POST | `/api/auth/password` | Session | Change password with `{ oldPassword, newPassword }` |
| POST | `/api/auth/logout` | Public | Revoke the current session and clear its cookie |
| GET | `/api/profile` | Visitor | Public profile |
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
