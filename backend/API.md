# Portfolio API access

## Roles

- `visitor`: the role used by anonymous public requests and self-registered visitor accounts; its permissions are limited to public portfolio access and inquiries.
- `owner`: administrator accounts sign in with a username or email and password. The server issues an eight-hour HTTP-only, same-site session cookie. The first account must change its password before opening the dashboard.
- Custom roles can be assigned to team accounts. The owner creates accounts in the dashboard with a temporary password; team members sign in at `/signin` and must change that password at first sign-in. The frontend also keeps `/login` as an alias. A manager can only assign roles whose permissions are within their own permission set.

The MySQL RBAC schema uses `roles`, `permissions`, `role_permissions`, `users`, and `auth_sessions`. Startup seeds visitor and owner roles and their permissions. To create the first owner account, set a random `ADMIN_SETUP_TOKEN` of at least 32 characters in `backend/.env`, start the API, then call `POST /api/auth/setup` once with `{ username, email?, password, setupToken }`. Use an initial password of at least 8 characters. This one-time setup endpoint cannot create additional accounts. After the owner account exists, anyone can register a visitor account from the shared sign-in page with a Gmail address and password. Registration always assigns the built-in `visitor` role; it cannot grant dashboard access. The setup token is only needed for the one-time owner request.

`ADMIN_API_TOKEN` remains available for direct API clients that use bearer authentication. The frontend dashboard uses administrator sessions instead. If configuring the optional bearer token, use a random value of at least 32 characters; the raw value is never stored in MySQL.

The `menu_items` table stores ordered primary, footer, and admin navigation entries associated with a role. Its setup is in the separate `scripts/migrations/003_menu_items.sql` migration. The owner dashboard provides menu and role CRUD screens. Active primary entries assigned to the `visitor` role are returned by the public navigation endpoint and rendered by the portfolio. Apply `scripts/migrations/010_public_primary_menus.sql` to seed Projects and Services for existing databases. Built-in `visitor` and `owner` roles cannot be deleted or renamed; roles referenced by menu items or API credentials cannot be deleted.

The MySQL connection, auth, and SMTP settings are read from `backend/.env`; see `.env.example` for mail settings. `INQUIRY_NOTIFICATION_EMAIL` can set a private notification inbox; if empty, the profile's public `contactEmail` is used. `MAIL_FROM` is required, and SMTP authentication credentials can be left blank only when the SMTP relay accepts unauthenticated local connections. On an existing database, apply `scripts/migrations/012_submission_email_delivery_status.sql` before running the updated backend. Set your local MySQL password, `ADMIN_SETUP_TOKEN`, and (for Google sign-in) `GOOGLE_CLIENT_ID` to the same OAuth Client ID used by `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`. Add your development and production website origins to the OAuth client's authorized JavaScript origins. On an existing database, apply `scripts/migrations/007_google_admin_identity.sql` before using Google sign-in. Run `scripts/migrations/008_seed_portfolio_content.sql` and `009_portfolio_seo_content.sql` once to copy the current frontend portfolio content into the database; these seeds only fill initial empty values. Create the `portfolio_db` database before starting the backend. You can run `scripts/migrations/001_initial_schema.sql` in MySQL Workbench to create it. `.env` is ignored by Git. The backend also creates its tables and initial empty portfolio records on startup.

The contact section uses the contact form as its primary action, a meeting request as the secondary action, and optional direct email, LinkedIn, and WhatsApp links. Apply `scripts/migrations/013_contact_channels.sql` on an existing database, then set `linkedinUrl` and `whatsappNumber` in the Profile editor. Empty values hide those direct links. Public section paths and hashes resolve only when an active primary menu item assigned to `visitor` exposes that section; otherwise the browser returns to Home. Apply `scripts/migrations/014_restrict_experience_menu.sql` to hide Experience from visitors. Public section navigation keeps the current section in browser history state without leaving a section fragment in the address bar. The admin dashboard keeps `/admin` as its visible URL and stores the selected tab in browser history state. Existing `?tab=` URLs are permission-checked, then cleaned to `/admin`; admin API routes independently enforce permissions.

## Routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Backend and MySQL health |
| POST | `/api/auth/setup` | One-time | Create the first super-admin using `ADMIN_SETUP_TOKEN`; provide `{ username, email?, password, setupToken }` |
| POST | `/api/auth/register` | Public (rate limited) | After owner setup, create a visitor account with `{ email, password }`; email must be Gmail and password must be at least 12 characters. New rows are assigned the built-in `visitor` role. |
| POST | `/api/auth/login` | Public | Sign in with `{ identifier, password }`; sets an HTTP-only session cookie |
| POST | `/api/auth/google` | Public | Verify a Google Identity Services credential and sign in an existing team account with the same verified email |
| GET | `/api/auth/session` | Session | Check the current account role, permissions, and first-login password-change status |
| POST | `/api/auth/password` | Session | Change password with `{ oldPassword, newPassword }` |
| POST | `/api/auth/logout` | Public | Revoke the current session and clear its cookie |
| GET | `/api/profile` | Visitor | Public profile, including optional LinkedIn and WhatsApp contact details |
| GET | `/api/menus` | Public | Active primary navigation entries assigned to the visitor role |
| GET | `/api/skills` | Visitor | Skills list |
| GET | `/api/experience` | Visitor | Experience list |
| GET | `/api/projects` | Visitor | Projects list |
| GET | `/api/projects/:id` | Visitor | Project by ID or slug |
| GET | `/api/services` | Visitor | Services list |
| GET | `/api/resume` | Visitor | Resume metadata |
| POST | `/api/contact` | Visitor (rate limited) | Submit `{ name, email, message }`; saves first, then sends owner notification and visitor acknowledgement |
| POST | `/api/meeting-requests` | Visitor (rate limited) | Submit `{ name, email, preferredTimes }`; saves first, then sends owner notification and visitor acknowledgement |
| POST | `/api/visits` | Visitor | Record a visit with `{ visitorId: "<browser UUID>" }` |
| GET | `/api/visits/count` | Visitor | Return all-time unique browsers and visits counted at most once per 30 days |
| GET | `/api/admin/session` | Owner | Confirm owner access and role |
| GET | `/api/admin/content/:type` | Owner | Read profile, resume, skills, experience, projects, or services |
| POST | `/api/admin/content/:type` | Owner | Replace content object or collection |
| GET | `/api/admin/submissions/contact` | Owner | Read contact inquiries |
| GET | `/api/admin/submissions/meetings` | Owner | Read meeting requests |
| POST | `/api/admin/submissions/:type/:id/retry-email` | Owner (`submissions:read`) | Retry notification or acknowledgement messages that have not been sent |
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
| GET | `/api/admin/users` | `users:manage` | List team accounts without password data |
| GET | `/api/admin/users/assignable-roles` | `users:manage` | List non-owner roles within the current account's permission set |
| POST | `/api/admin/users` | `users:manage` | Create `{ username, email, password, roleId }`; account must change its temporary password at sign-in |
| GET | `/api/admin/security/risks` | `security:manage` | List project security risks and treatment plans |
| POST | `/api/admin/security/risks` | `security:manage` | Record a risk with likelihood and impact on a 1–5 scale |
| POST | `/api/admin/security/risks/:id/update` | `security:manage` | Update risk fields or workflow status |
| GET | `/api/admin/security/incidents` | `security:manage` | List incidents and response status |
| POST | `/api/admin/security/incidents` | `security:manage` | Log an incident and severity |
| POST | `/api/admin/security/incidents/:id/update` | `security:manage` | Update incident status; resolving stamps the resolution time |
| GET | `/api/admin/security/audit` | `security:manage` | Read the newest 100 security management audit events |

## Current limitation

The backend connects to a local MySQL instance. Contact and meeting requests are saved before SMTP sends the owner notification and visitor acknowledgement. The admin dashboard shows delivery status and can retry messages that were not sent. If SMTP is not configured, requests still save and the email status is `skipped`. The visitor acknowledgement is sent to the address entered in the form. Contact and meeting requests share a limit of five per browser per India calendar day in local storage, with a server-side limit of five per IP and India calendar day. The server-side in-memory limit resets when the API restarts and should be replaced with shared limiting before deploying multiple API instances. One accepted request can result in two messages: an owner notification and a visitor acknowledgement. Registration checks Gmail address format but does not verify mailbox ownership. AI and database backups are not implemented yet. Signup also has an in-memory per-IP rate limit. Login applies a per-account lock after five failed attempts. The visitor API hashes client-provided browser UUIDs and filters common bot user agents. The frontend stores the random browser UUID in local storage; disclose this identifier in the site's privacy information. The local SQLite file from the earlier setup is retained but is no longer read or updated. The development script runs without Node's watch mode because this Windows environment blocks its child-process spawn.

## Backend organization

- `models/`: MySQL reads and writes.
- `services/`: validation and portfolio or submission rules.
- `controllers/`: HTTP request and response handling.
- `routes/`: API paths and role protection.
- `middleware/`: visitor role assignment, permission checks, and shared error responses.
- `scripts/migrations/`: versioned SQL changes for database setup and future schema updates.
