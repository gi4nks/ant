# Ant — Context

`@gi4nks/ant` is a shared authentication library for the `gi4nks` monorepo. It exposes two distinct API surfaces to support different runtime environments:

## 1. Root API (`@gi4nks/ant`)
*   **Target**: Next.js applications (App Router / Pages Router).
*   **Features**: Full-featured class-based `AntAuth` client, middleware integration (`createAntMiddleware`), session cookie management, and automatic credential checking.
*   **Dependencies**: Requires `next`, `next/headers`, and `next/server`.
*   **Usage**: `import { auth } from '@gi4nks/ant'` or `import { AntAuth } from '@gi4nks/ant'`.

## 2. Core API (`@gi4nks/ant/core`)
*   **Target**: Framework-agnostic Node.js runtimes (e.g., Hono, Express, bare Bun/Node scripts).
*   **Features**: Pure, low-level primitives for JWT signing/verification, password hashing (bcrypt), and configuration resolution.
*   **Dependencies**: Zero framework dependencies (uses `jose` and `bcryptjs` directly).
*   **Resolution**: `./core` resolves to compiled `dist/core.*` artifacts (tsup: ESM `.mjs`, CJS `.js`, `.d.ts`) instead of raw TypeScript source, avoiding Node's `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` in plain-Node consumers. The root `"."` export remains source-based for Next.js.
*   **Usage**: `import { signToken, verifyToken } from '@gi4nks/ant/core'`.

## Architecture
The library follows a "Core + Adapter" pattern. The `src/core` directory contains all business logic and cryptographic primitives that are completely decoupled from the HTTP layer. The `src/next` directory provides the Next.js-specific adapters (cookies, headers, middleware) that consume the core primitives. This separation ensures that the authentication logic can be reused across the monorepo without forcing a Next.js dependency on non-Next.js projects.

## Exports
- `.` (Root): Source-based TypeScript exports for Next.js. Includes `AntAuth`, `auth` instance, middleware, and session helpers. Requires `next/headers` and `next/server`.
- `./core`: Compiled framework-agnostic primitives (`dist/core.mjs` for ESM, `dist/core.js` for CJS). Requires `npm run build` to generate the `dist/` directory (which is gitignored) before consuming in non-Next.js environments like flowstate.

## Domain Invariants
- **Secret Handling**: Requires `ANT_JWT_SECRET` of at least 32 characters.
- **Production Security**: Plaintext passwords are forbidden in production; `ANT_AUTH_PASSWORD_HASH` (bcrypt) is mandatory.
- **Algorithm**: Uses HS256 for JWT signing and verification.
- **Cookie Flags**: Secure cookies are the default in production (`HttpOnly`, `Secure`, `SameSite=Strict`).

## ADR Index
See `docs/adr/` for architectural decisions:
- 001-framework-agnostic-core.md
- 002-core-subpath-compiled-export.md
- 003-hs256-jwt-bcrypt-core.md
- 004-dual-remote-release-flow.md