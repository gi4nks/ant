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