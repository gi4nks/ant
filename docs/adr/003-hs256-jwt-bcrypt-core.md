# ADR 003: HS256 JWT core with bcrypt password verification

## Status

Accepted

## Date

2026-01-31

## Context

`@gi4nks/ant` needed a minimal, framework-agnostic authentication primitive layer: issue and verify session tokens and check user credentials. The package is consumed both from Next.js apps (which already bring heavy runtime dependencies) and from bare Node services such as flowstate, so the crypto core had to be lightweight and runtime-portable.

Evidence in the codebase:

- `src/core/token.ts` signs and verifies tokens exclusively with `jose` using the `HS256` algorithm (`SignJWT`/`jwtVerify` with `algorithms: ['HS256']`), pre-encrypting the secret into `Uint8Array` (`secretBytes`) during config resolution.
- `src/core/password.ts` verifies passwords via `bcryptjs` (`compareSync`) when `passwordHash` is configured, and falls back to a constant-time string comparison (`safeCompare`, built on a custom `timingSafeEqual`) for the plaintext path.
- `src/core/auth.ts` wires the two together in `checkCredentials` and enforces a production rule: plaintext passwords are rejected in production (`NODE_ENV === 'production'`) unless `ANT_AUTH_PASSWORD_HASH` is provided.

History note: an earlier fix (`5c4da0b`, "replace node:crypto with custom timingSafeEqual for edge compatibility") shows the constant-time comparison was deliberately implemented without Node's crypto module so the core stays compatible with edge runtimes.

## Decision

The core authentication layer uses:

- **HS256 (HMAC with SHA-256) symmetric JWTs via `jose`** for session tokens — a single shared secret, no asymmetric key management.
- **bcrypt (`bcryptjs`)** for password verification when a hash is supplied, with a **custom timing-safe comparison** for the plaintext fallback path.

Rationale (partially inferred): HS256 keeps the package simple for single-secret, single-user/local-first deployments; `jose` is isomorphic (works in Node and edge runtimes); `bcryptjs` avoids native (CGO/node-gyp) build dependencies. The plaintext fallback with constant-time comparison is inferred to preserve development convenience while mitigating timing attacks; production hardening is enforced by the `ANT_AUTH_PASSWORD_HASH` requirement.

## Consequences

- Positive: minimal, portable crypto surface; no native builds; tokens are compact and fast to sign/verify.
- Positive: timing-safe comparison protects the plaintext path; production enforces hashed passwords.
- Negative: symmetric signing means every verifier must hold the shared secret (no public-key delegation); asymmetric algorithms would be required for multi-service verification.
- Scope: token verification is pinned to `HS256` only; algorithm-confusion attacks are prevented by the explicit `algorithms` allow-list.

## Scope / Files

- `src/core/token.ts`, `src/core/password.ts`, `src/core/auth.ts`