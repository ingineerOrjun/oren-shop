# API Design

Populated per feature. This doc defines the **conventions** every endpoint follows.

## Surface
- **Server Actions** for mutations invoked from our own UI (typed, no manual fetch, CSRF-protected by Next).
- **Route Handlers** (`src/app/api/*`) for webhooks (Khalti callbacks), third-party integrations, and any public/programmatic API.

## Conventions
- **Validation:** every input parsed with a **zod** schema at the boundary before use. Reject with 422 + field errors.
- **Response envelope (route handlers):**
  ```jsonc
  // success
  { "ok": true, "data": { /* ... */ } }
  // error
  { "ok": false, "error": { "code": "STRING_CODE", "message": "human readable", "fields": { } } }
  ```
- **Status codes:** 200/201 success · 400 malformed · 401 unauthenticated · 403 unauthorized · 404 missing · 409 conflict · 422 validation · 429 rate-limited · 500 server.
- **Auth:** protected routes check session (Better Auth) then RBAC. Never trust client-supplied user/role/price.
- **Money:** always integer paisa in requests/responses; format to NPR only at the view layer.
- **Idempotency:** payment/webhook handlers use idempotency keys to survive retries.
- **Rate limiting:** applied to auth, checkout, and webhook endpoints.
- **Errors:** never leak stack traces or internal messages to clients; log server-side (Sentry) with a correlation id.

## Endpoint index
_None yet — added as features ship (M1 onward)._
