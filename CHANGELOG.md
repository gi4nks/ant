# [2.2.0](https://github.com/gi4nks/ant/compare/v2.1.0...v2.2.0) (2026-12-26)


### Features

* **flow:** T1 — Add new ADRs `003` (HS256 JWT via `jose` + bcrypt password core, evidenced by `src/core/token.ts`, `src/core/password.ts`, `src/core/auth.ts`) and `004` (dual-remote GitHub/Gitea release flow with semantic-release, evidenced by `git remote -v`, `.github/workflows/release.yml`, `package.json` release config); gather dates/rationale via `git log --oneline` first and mark inferences. ([e7a457d](https://github.com/gi4nks/ant/commit/e7a457d889bab0423a8c7581a077f4d2be63ed0b))
* **flow:** T2 — Rewrite `CONTEXT.md` (architecture: entry points, `.` vs `./core` exports, token/cookie flow, env config; shared helpers; domain invariants: secret handling, HS256, secure cookie flags, mandatory password hash in prod / no plaintext in prod; ADR index listing all ADRs incl. new 003/004) and append a short "Exports" section to `README.md` (`.` = Next.js session/cookies/middleware from TS source; `./core` = compiled `dist/core.mjs`/`dist/core.js`, requires `npm run build` to produce gitignored `dist/` before copying into non-Next.js consumers such as flowstate). ([e5d123b](https://github.com/gi4nks/ant/commit/e5d123bdd7163c1a3555cb5f61f95a75fb636757))

# [2.1.0](https://github.com/gi4nks/ant/compare/v2.0.0...v2.1.0) (2026-12-26)


### Features

* **flow): T4 — Context-sync (docs:** the new `./core` subpath is a public API/module-boundary change — replace-don't-append CONTEXT.md summary of the ant package surface (root Next.js API + framework-agnostic `./core`) and create/update the relevant ADR under `docs/adr/` documenting the framework-agnostic core split. ([c3d229e](https://github.com/gi4nks/ant/commit/c3d229e73098dbf12a27b45e0507e6368582ef1a))
* **flow:** T1 — Build compiled core artifacts and repoint `./core` export. Update `package.json`: `build` script → `tsup src/index.ts src/core/index.ts --format cjs,esm --dts`; `exports["./core"]` → `{"types": "./dist/core.d.ts", "import": "./dist/core.mjs", "require": "./dist/core.js"}`. Leave `"."` export and `main`/`module`/`types` root fields untouched. ([8221929](https://github.com/gi4nks/ant/commit/822192981f13f9efd258d6998c7f0ecd87043fca))
* **flow:** T1 — Create `src/core/index.ts` re-exporting only framework-agnostic core modules (`export * from './types'; export * from './auth'; export * from './token'; export * from './password';`), with no imports from `src/next/*` or `./env`. ([161ff9d](https://github.com/gi4nks/ant/commit/161ff9dfe774b3ee85673603271867aa4f50c586))
* **flow:** T2 — Add a deterministic plain-Node import test for the built `./core` export. New test (e.g. `src/core/export.test.ts` using `node:child_process` to run `node --input-type=module -e "import('./dist/core.mjs')..."`) asserting the ESM bundle loads and exposes a known export (e.g. `signToken` is a function), proving no `.ts` source path is loaded by plain Node. ([70b3d19](https://github.com/gi4nks/ant/commit/70b3d19780b4916169a76b74ff1a0bbe7517dcaa))
* **flow:** T2 — Extend `package.json` `exports` by adding a `"./core"` entry: `{ "types": "./src/core/index.ts", "import": "./src/core/index.ts", "require": "./src/core/index.ts" }`, keeping the existing `"."` export unchanged. ([93f721b](https://github.com/gi4nks/ant/commit/93f721b96af63d18a84b370f1bebaa284f735d80))
* **flow:** T3 — Add deterministic Vitest test `src/core/index.test.ts` importing from `./index` (the core barrel) asserting `signToken`, `verifyToken`, `verifyPassword`, `safeCompare`, `resolveConfig`, `checkCredentials` are exported and work end-to-end (sign a token with the resolved `secretBytes`, verify it back; bcrypt-hash + `verifyPassword`; `safeCompare` true/false; `checkCredentials` true/false), and that the module never loads `next/headers` (assert no `next` import via a static read of `src/core/index.ts`). ([e7209fb](https://github.com/gi4nks/ant/commit/e7209fb3364437a057d6d28c8939eb07734fa572))
* **flow:** T3 — Context sync — update `CONTEXT.md` (Core API section: note that `./core` resolves to compiled `dist/core.*` artifacts via tsup, `"."` remains source-based for Next.js) and create `docs/adr/002-core-subpath-compiled-export.md` (supersedes nothing; records why `./core` ships compiled JS instead of TS source, given `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). Replace-don't-append, keep CONTEXT.md under budget. ([db187e2](https://github.com/gi4nks/ant/commit/db187e2bb1b442a8652847ec76e178be5f1e8652))

# [2.0.0](https://github.com/gi4nks/ant/compare/v1.2.1...v2.0.0) (2026-02-08)


### Features

* simplify to single-user focus and enhance security defaults ([b65341c](https://github.com/gi4nks/ant/commit/b65341cbdb867c48d795626628931c7e800ba90d))


### BREAKING CHANGES

* Removed multi-user support (provider API), rate-limiting, and built-in UI components. Environment validation is now internal (removed zod dependency). Plaintext passwords are now strictly forbidden in production.

## [2.0.2] - 2026-12-26

- Release v2.0.2

## [2.0.1] - 2026-12-26

- Release v2.0.1

## [1.2.1](https://github.com/gi4nks/ant/compare/v1.2.0...v1.2.1) (2026-01-31)


### Bug Fixes

* lazy initialize configuration to avoid crashes on import during build ([2e4501d](https://github.com/gi4nks/ant/commit/2e4501db73d744e9201feffc79b7e4b2c76c0849))

# [1.2.0](https://github.com/gi4nks/ant/compare/v1.1.3...v1.2.0) (2026-01-31)


### Features

* add multi-user support via Credentials Provider ([22497b4](https://github.com/gi4nks/ant/commit/22497b49a3ed04b2689d93c8cc57ab99751c6c4a))

## [1.1.3](https://github.com/gi4nks/ant/compare/v1.1.2...v1.1.3) (2026-01-31)


### Bug Fixes

* relax production password hash enforcement to warning and update docs ([1e9fadd](https://github.com/gi4nks/ant/commit/1e9fadd56734cb4fbc6e44112df87b9ce60d1f03))

## [1.1.2](https://github.com/gi4nks/ant/compare/v1.1.1...v1.1.2) (2026-01-31)


### Bug Fixes

* replace node:crypto with custom timingSafeEqual for edge compatibility ([5c4da0b](https://github.com/gi4nks/ant/commit/5c4da0be38a45cc3f39862d080a6aa59998ef164))

## [1.1.1](https://github.com/gi4nks/ant/compare/v1.1.0...v1.1.1) (2026-01-31)


### Bug Fixes

* added verify credentials ([64c4084](https://github.com/gi4nks/ant/commit/64c4084745dedde589f3b96e71c11f1f7190d321))

# [1.1.0](https://github.com/gi4nks/ant/compare/v1.0.0...v1.1.0) (2026-01-31)


### Features

* add debug logging and document LoginForm in README ([c1da1a0](https://github.com/gi4nks/ant/commit/c1da1a0b991ff6a02485d50eb0d5799b2878c085))

# 1.0.0 (2026-01-31)


### Features

* add login handlers, rate limiting and UI components ([1b9afa8](https://github.com/gi4nks/ant/commit/1b9afa89f3cbf4bd5c50b90380392b28b415658e))
