# Portfolio and Project Security Management

A full-stack portfolio application with a private administration workspace and a project security management area. Administrators can maintain portfolio content, users, roles, and menus, then track security risks, incident response, and security management audit events.

## Features

- Vue 3 frontend with Vite and an Express 5 JSON API.
- MySQL persistence with parameterized queries.
- Role-based access control for administrator functions.
- Password hashing with scrypt, session token hashing, HTTP-only SameSite cookies, failed-login lockout, and one-time initial owner setup.
- Security risk register with likelihood and impact ratings, owners, treatment plans, review dates, and workflow status.
- Incident log with severity and response status.
- Audit trail for security risk and incident create/update actions.
- Portfolio contact and meeting request forms, visitor totals, and editable content.

## Requirements

- Node.js 24 or newer.
- MySQL 8.0 or a compatible MySQL server.
- npm.

## Local setup

### 1. Configure the database

Create the database and base schema by running `backend/scripts/migrations/001_initial_schema.sql` in MySQL Workbench. Set up a MySQL account for the API. For a local development database, update the connection values in `backend/.env`.

### 2. Configure the backend

Create `backend/.env` from the example and set the database values and a random one-time administrator setup token of at least 32 characters:

```powershell
Copy-Item backend/.env.example backend/.env
```

Add this setting to `backend/.env`:

```dotenv
ADMIN_SETUP_TOKEN=replace-this-with-a-long-random-secret
```

Replace the sample value before starting the server. `.env` files are ignored by Git. SMTP settings are optional for running the app; configure them if you want inquiry email delivery. Google sign-in is also optional and requires `GOOGLE_CLIENT_ID` in the backend and `VITE_GOOGLE_CLIENT_ID` in the frontend.

### 3. Install packages

```powershell
cd backend
npm install
cd ../frontend
npm install
```

### 4. Start the API and frontend

In one terminal:

```powershell
cd backend
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm run dev
```

Open the Vite URL printed in the frontend terminal. Vite forwards `/api` requests to `http://localhost:3001`.

### 5. Create the first administrator

With the backend running, call the one-time setup endpoint. Example using `curl`:

```sh
curl -X POST http://localhost:3001/api/auth/setup \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","email":"admin@example.com","password":"use-a-unique-password-here","setupToken":"your-configured-admin-setup-token"}'
```

Sign in at `/signin` and change the temporary password when prompted. Remove `ADMIN_SETUP_TOKEN` from the runtime environment after initial setup. Open `/admin` for the administration workspace.

## Security workspace

Apply `backend/scripts/migrations/015_security_management.sql` before using the Security tab. It creates the risk, incident, and audit tables and grants the built-in owner role the `security:manage` permission.

The workspace supports:

- Risk records with likelihood and impact from 1–5. Score is calculated as likelihood × impact.
- Risk treatment, ownership, review date, and status tracking.
- Incident records with severity and response lifecycle status.
- Read-only UI access to the latest 100 security management audit events.

Only accounts whose roles include `security:manage` can access these APIs. Assign the permission carefully through the Roles workspace.

## Useful commands

```powershell
# Frontend production build
cd frontend
npm run build

# Start the backend
cd ../backend
npm start
```

The backend listens on port 3001 by default. Set `PORT` to change it.

## Documentation

- [Security system design, diagrams, threat assessment, deployment and verification](SECURITY_SYSTEM.md)
- [Backend API routes and access model](backend/API.md)
- [Database migration notes](backend/scripts/README.md)

## Production security notes

Use HTTPS, set `NODE_ENV=production`, and use a `Secure` cookie over TLS. Configure MySQL TLS, least-privilege database credentials, encrypted backups, private database networking, shared rate limiting, and centralized monitoring before public deployment.

MFA, automated threat detection, external immutable audit retention, and automated backup orchestration are not currently implemented. The API’s signup and inquiry rate limits are in-memory and need a shared store for multi-instance deployments. Review [SECURITY_SYSTEM.md](SECURITY_SYSTEM.md) for the detailed limitations and security verification procedures.
