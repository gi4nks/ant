# ADR-001: Framework-Agnostic Core Extraction

## Status
Accepted

## Date
2026-12-26

## Context
Previously, `@gi4nks/ant` was designed exclusively as a Next.js library. This created a tight coupling between the authentication logic (JWT, password hashing, configuration) and the Next.js runtime (via `next/headers`, `next/server`).

Other projects in the monorepo, such as `flowstate` (built with Hono), require the same authentication primitives but cannot depend on Next.js. Importing the root entry point (`@gi4nks/ant`) into these projects would pull in unnecessary framework code and potentially cause runtime errors due to missing Next.js context.

## Decision
We will split the library into two distinct entry points:

1.  **`@gi4nks/ant` (Root)**: The existing full-featured API for Next.js. It re-exports everything from the core and adds Next.js-specific adapters (cookies, middleware, session management).
2.  **`@gi4nks/ant/core` (New)**: A new subpath export that exposes **only** the framework-agnostic primitives:
    *   `src/core/types.ts` (Configuration types)
    *   `src/core/auth.ts` (Configuration resolution, credential checking)
    *   `src/core/token.ts` (JWT signing/verification via `jose`)
    *   `src/core/password.ts` (Password hashing/verification via `bcryptjs`)

The `src/core/index.ts` barrel file explicitly re-exports only these modules. It does **not** import or re-export anything from `src/next/*` or `./env`.

## Consequences

### Positive
*   **Reusability**: Non-Next.js projects (Hono, Express, CLI tools) can now use `@gi4nks/ant/core` for authentication without installing Next.js.
*   **Clarity**: The API boundary is now explicit. If you need Next.js integration, use the root. If you need pure logic, use `/core`.
*   **Bundle Size**: Consumers of `/core` avoid pulling in Next.js-related code paths.

### Negative
*   **Maintenance**: We must ensure that `src/core` remains free of Next.js dependencies. Any future feature added to the core must be verified to not leak framework-specific code.
*   **Documentation**: Users must understand the difference between the two entry points.

## Implementation Details
*   Added `src/core/index.ts` as the barrel file for the core API.
*   Updated `package.json` `exports` field to include `"./core"`.
*   Added `src/core/index.test.ts` to verify that the core API works independently and does not accidentally import `next/headers`.