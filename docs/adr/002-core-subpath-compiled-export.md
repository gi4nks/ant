# ADR 002: `./core` subpath ships compiled artifacts, not TypeScript source

## Status

Accepted

## Date

2026-12-26

## Context

`@gi4nks/ant` exposes two entry points:

- `@gi4nks/ant` (`.`) — the Next.js adapter surface (`AntAuth`, `createAntMiddleware`, cookie handling). It depends on `next`, `next/headers`, and `next/server`, so it must be consumed from within a Next.js build where those imports resolve.
- `@gi4nks/ant/core` (`./core`) — the framework-agnostic primitive layer (JWT sign/verify via `jose`, bcrypt hashing, config resolution) intended for bare Node, Hono, Express, and similar runtimes.

The initial implementation pointed `./core` at raw TypeScript source (`./src/core/index.ts`). Plain-Node consumers that import the package without a TypeScript-aware loader hit `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING` (or equivalent ESM/TS resolution failures), because Node does not strip types inside `node_modules` for ESM entry points without explicit opt-in.

## Decision

Ship `./core` as pre-compiled artifacts produced by tsup:

```jsonc
"exports": {
  ".":   { "import": "./src/index.ts", "require": "./src/index.ts", "types": "./src/index.ts" },
  "./core": { "import": "./dist/core.mjs", "require": "./dist/core.js", "types": "./dist/core.d.ts" }
}
```

The root `.` export stays source-based: Next.js consumers compile the package through their own bundler, which handles TypeScript natively, so there is no benefit in shipping a prebuilt artifact there — and no risk of a type-stripping error.

`./core` is built with `tsup src/core/index.ts --format cjs,esm --dts` (bundled alongside `src/index.ts` for DTS generation), emitting:

- `dist/core.mjs` — ESM entry for `import` conditions
- `dist/core.js` — CJS entry for `require` conditions
- `dist/core.d.ts` — type declarations for `types` condition

## Consequences

**Positive**

- Plain-Node and non-Next.js runtime consumers can `import { signToken } from '@gi4nks/ant/core'` without TypeScript tooling, loaders, or flags.
- The core surface stays framework-agnostic: no `next/*` import can leak into `dist/core.*` (enforced by a static-read test in `src/core/index.test.ts`).
- Root and core entry points can evolve independently; the root remains ergonomic for Next.js's bundler pipeline.

**Negative / trade-offs**

- The `./core` path now requires a `npm run build` (or `prepare` hook) step before consumption; source edits are not picked up live.
- DTS generation runs tsup, so build time grows slightly.

**Neutral**

- This ADR supersedes nothing; it is the first formal record of the dual-surface packaging strategy.

## Enforcement

- `src/core/export.test.ts` verifies the built ESM artifact loads in a plain Node subprocess and exposes known exports.
- `src/core/index.test.ts` asserts the core barrel never imports `next/*` (static read of `src/core/index.ts`).