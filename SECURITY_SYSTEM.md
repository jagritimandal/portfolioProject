# Project Security Management System

## Overview and scope

This project adds a security management workspace to the existing Vue 3, Express 5, and MySQL portfolio application. Owners and delegated security administrators can maintain a risk register, record incidents, move records through response states, and review management audit events. Existing role permissions protect both the UI and each API route.

Risk score is `likelihood × impact`, with each input rated 1–5. Use the score to prioritize review, not as a substitute for a documented decision. A practical starting band is 1–4 low, 5–9 moderate, 10–16 high, and 17–25 critical; the organization should approve its own thresholds and acceptance authority.

## Objectives and requirements

| Requirement | Implementation / status |
| --- | --- |
| Authenticated login, registration, sessions, password protection | Existing application uses scrypt password hashes, HTTP-only SameSite session cookies, hashed server-side session tokens, account lockout, and one-time owner setup. Public registration is visitor-only. |
| RBAC and least privilege | Existing roles and permissions; Security endpoints require `security:manage` independently of frontend visibility. |
| MFA | Not implemented in this increment. Enable MFA through a supported identity provider or add TOTP/WebAuthn before treating administrator authentication as production complete. Google sign-in alone is not MFA. |
| SQL injection and XSS defenses | Database values in new endpoints use parameterized mysql2 statements; Vue renders text through interpolation. Keep user-controlled HTML out of `v-html`. |
| API security | JSON body limit is 16 KB, validated enumerations and lengths, authenticated authorization middleware, generic errors, and parameterized queries. Apply shared rate limiting and request monitoring at the edge for production. |
| Sensitive data encryption | Database transport and storage encryption are deployment responsibilities; no application field-level encryption is provided. Configure TLS to MySQL and encrypted volumes/backups. Keep keys outside the database and source tree. |
| Monitoring and incident reporting | Security workspace supports manual risk and incident entry and logs its own create/update actions. It is not an automated SIEM, alerting, or anomaly-detection service. Forward infrastructure and application logs to a monitored central service. |
| Backups and reports | Audit view shows the latest 100 security management actions. Database backup and restore instructions are below. |

## Architecture

```mermaid
flowchart LR
  Admin[Owner / security administrator] -->|HTTPS, secure session cookie| UI[Vue admin workspace]
  UI -->|JSON API| API[Express API]
  API --> Auth[Session and RBAC middleware]
  Auth --> DB[(MySQL)]
  API --> Risk[Risk and incident controller]
  Risk --> Model[Validated security model]
  Model --> DB
  Model --> Audit[Append-only management audit events]
  Audit --> DB
  Ops[Operations / SIEM] -. TLS logs, alerts, backups .-> API
```

## Use cases

```mermaid
flowchart LR
  Owner((Owner))
  SecAdmin((Security administrator))
  Owner --> Login[Sign in]
  SecAdmin --> Login
  Login --> Check{Has security:manage?}
  Check -->|Yes| Risks[Create and update risk register]
  Check -->|Yes| Incidents[Log and update incident response]
  Check -->|Yes| Audit[Review security audit events]
  Check -->|No| Denied[API returns 403]
  Risks --> Event[Management action recorded]
  Incidents --> Event
```

## Data flow diagram

```mermaid
flowchart TD
  User[Administrator browser]
  Express[Express API / validation]
  RBAC[Session and permission checks]
  RiskDB[(security_risks)]
  IncidentDB[(security_incidents)]
  AuditDB[(security_audit_events)]
  User -->|TLS JSON request and cookie| Express
  Express --> RBAC
  RBAC -->|authorized request| RiskDB
  RBAC -->|authorized request| IncidentDB
  RiskDB -->|create/update action| AuditDB
  IncidentDB -->|create/update action| AuditDB
  RiskDB --> Express
  IncidentDB --> Express
  AuditDB -->|read latest 100| Express
  Express -->|TLS JSON response| User
```

## Entity relationship diagram

```mermaid
erDiagram
  USERS ||--o{ SECURITY_AUDIT_EVENTS : performs
  SECURITY_RISKS {
    char36 id PK
    varchar title
    varchar asset
    tinyint likelihood
    tinyint impact
    enum status
    varchar owner
    text treatment
    date review_due_at
  }
  SECURITY_INCIDENTS {
    char36 id PK
    varchar title
    enum severity
    enum status
    datetime detected_at
    datetime resolved_at
  }
  SECURITY_AUDIT_EVENTS {
    bigint id PK
    int actor_user_id FK
    varchar action
    varchar resource_type
    varchar resource_id
    json details_json
    timestamp created_at
  }
  USERS {
    int id PK
    varchar username
  }
```

## Database and API

Migration `backend/scripts/migrations/015_security_management.sql` creates `security_risks`, `security_incidents`, and `security_audit_events`, and grants the owner `security:manage`. The security tables have indexes for status/priority review; database checks and API validation constrain likelihood and impact to 1–5. The audit table records the actor, action, resource, small structured details, and timestamp. Avoid placing secrets, credentials, full request bodies, or unnecessary personal information in audit details.

Run the migration once in MySQL Workbench after the existing migrations. Then sign in at `/admin`. The owner can use the Security tab. To delegate, use Roles to create a tightly scoped role containing `security:manage`, then assign that role to a team account. API authorization remains authoritative even if a user crafts requests manually.

## Threat assessment and controls

| Threat | Likelihood / impact starting view | Controls and follow-up |
| --- | --- | --- |
| Credential theft or password reuse | Medium / High | Scrypt hashes, lockout, secure cookies; require MFA and a password manager for privileged accounts. |
| Unauthorized privilege escalation | Low / Critical | Permission checks per endpoint, owner-only role management; review role grants and administrator accounts quarterly. |
| SQL injection | Low / High | Parameterized statements for new database access; continue reviewing all query construction. |
| Stored or reflected XSS | Medium / High | Vue text interpolation and no HTML rendering for security records; deploy a restrictive Content Security Policy. |
| Session theft / CSRF | Medium / High | HTTP-only, SameSite=Strict cookie; production HTTPS and Secure cookie. Add origin/CSRF defenses if cross-site use is introduced. |
| Database or backup disclosure | Medium / Critical | Require TLS, encrypted disks and encrypted backups; restrict DB network access and separate backup credentials. |
| Unnoticed intrusion | Medium / High | Manual incident log and audit events; centralize auth, reverse proxy, host, and database logs and alert on suspicious patterns. |
| Audit tampering or loss | Medium / High | Audit UI is read-only and events are append-only through app interface; export to restricted external immutable storage for stronger assurance. |

## Deployment and maintenance

1. Use a supported Node LTS release, managed MySQL with private networking, and HTTPS termination. Set `NODE_ENV=production` so session cookies use `Secure`.
2. Set a unique, random `ADMIN_SETUP_TOKEN` (at least 32 characters) only for initial setup. Remove it from runtime configuration after the first administrator exists. Never commit `.env` files.
3. Use a least-privileged database account. Permit database ingress only from the API and backup service. Require MySQL TLS and verify the server certificate.
4. Apply migrations in order, including 015. Store migration execution records in the deployment runbook because this repository currently applies SQL manually and has no migration runner/history table.
5. Put the API behind a reverse proxy or gateway with request size limits, shared rate limiting, security headers, TLS, and access logs. Existing signup/submission rate limits are in-memory and do not protect a multi-instance deployment.
6. Back up MySQL daily with encryption at rest and a separate account. Keep retention such as 30 daily and 12 monthly copies, restrict restore permissions, and test a restore quarterly. Example logical backup: `mysqldump --single-transaction --routines --triggers portfolio_db | age -r <backup-recipient> > portfolio_db-YYYY-MM-DD.sql.age`. Protect the decryption identity separately; do not place it beside backups.
7. Send application and infrastructure logs to a central monitored system. Alert on repeated authentication failures, account lockouts, new privileged role assignments, critical incidents, backup failures, and API 5xx spikes. Do not log passwords, session tokens, MFA codes, or bearer credentials.
8. Review risks monthly and after significant changes; review privileged accounts and role assignments quarterly. Track an owner and next review date for every active risk. Preserve incident evidence and follow your organization’s notification and legal process.

## Security verification procedures

These are operator-run checks; no automated security test suite is included yet.

1. **Authorization:** sign in as an account without `security:manage`; call `GET /api/admin/security/risks` and confirm HTTP 403. Confirm direct POST requests are also denied.
2. **Session:** log out and replay the previous request; confirm HTTP 401. In production, inspect the cookie for `HttpOnly`, `SameSite=Strict`, and `Secure`.
3. **Input validation:** submit likelihood `0`, impact `6`, unknown enum statuses, oversized title, and malformed JSON; expect 400 and no inserted row.
4. **Injection:** enter a string such as `' OR 1=1 --` as a title and confirm it is stored as text, with other records unchanged.
5. **Audit:** create and update a risk and incident; confirm actor, action, resource ID, and timestamp appear. Confirm ordinary UI has no audit update/delete route.
6. **XSS:** enter `<script>alert(1)</script>` in a title; verify it renders visibly as text and does not execute.
7. **Backup recovery:** restore the encrypted backup to an isolated database and confirm counts and foreign keys, including security audit actor handling.
8. **Dependency/security review:** run the project’s dependency audit in CI, inspect findings, and perform a scheduled authenticated DAST scan against a staging deployment with test data.

## Known limitations

MFA, automated anomaly detection, immutable external audit export, automated report export, automatic migration tracking, and automated backup orchestration are not implemented by this increment. Data at rest and in transit must be enabled in the hosting environment. Existing visitor registration is not suitable as an administrator identity proofing flow. Complete these items before using the application to manage regulated or high-impact production assets.
