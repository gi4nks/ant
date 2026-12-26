# PLAN: Add framework-agnostic `./core` subpath export to `@gi4nks/ant`

## Goal

Expose `@gi4nks/ant/core` so non-Next.js Node/Hono apps (e.g. flowstate) can reuse the JWT/bcrypt primitives (`signToken`, `verifyToken`, `verifyPassword`, `safeCompare`, `resolveConfig`, `checkCredentials`) without importing anything from `src/next/*` (no `next/headers`). The existing `"."` export and public API stay completely unchanged (no breaking change for Next.js consumers).

## Non-Negotiable Constraints

- Do NOT modify `src/next/*` or `src/index.ts`; the `"."` export in `package.json` must stay byte-identical.
- `src/core/index.ts` re-exports only `./types`, `./auth`, `./token`, `./password` — never `./env` and never any `src/next/*` module.
- Surgical `edit`/small new files only; no rewrites of existing modules.
- ESM, `.js`-free imports as per current codebase style (relative imports without extension, matching existing files).
- Tests deterministic (no env/production-mode dependencies; `resolveConfig` called with explicit `secret`/`user`/`password` or `passwordHash` to skip `validateEnv`).
- Leave `lint` and full-suite/build verification to `flow complete`; per-task Verify uses fast targeted commands.

## Micro-Tasks (1 Task = 1 Clean Session)

- [x] **T1**: Create `src/core/index.ts` re-exporting only framework-agnostic core modules (`export * from './types'; export * from './auth'; export * from './token'; export * from './password';`), with no imports from `src/next/*` or `./env`. | Files: `src/core/index.ts` | Verify: `npx tsc --noEmit && ! grep -R "next/" src/core/index.ts`
- [x] **T2**: Extend `package.json` `exports` by adding a `"./core"` entry: `{ "types": "./src/core/index.ts", "import": "./src/core/index.ts", "require": "./src/core/index.ts" }`, keeping the existing `"."` export unchanged. | Files: `package.json` | Verify: `node -e "const e=require('./package.json').exports; if(!e['.']['import'].includes('src/index.ts')) process.exit(1); if(!e['./core']['import'].includes('src/core/index.ts')) process.exit(1); console.log('exports OK')"`
- [x] **T3**: Add deterministic Vitest test `src/core/index.test.ts` importing from `./index` (the core barrel) asserting `signToken`, `verifyToken`, `verifyPassword`, `safeCompare`, `resolveConfig`, `checkCredentials` are exported and work end-to-end (sign a token with the resolved `secretBytes`, verify it back; bcrypt-hash + `verifyPassword`; `safeCompare` true/false; `checkCredentials` true/false), and that the module never loads `next/headers` (assert no `next` import via a static read of `src/core/index.ts`). | Files: `src/core/index.test.ts` | Verify: `npx vitest run src/core/index.test.ts && npx tsc --noEmit`
- [x] **T4**: Context-sync (docs): the new `./core` subpath is a public API/module-boundary change — replace-don't-append CONTEXT.md summary of the ant package surface (root Next.js API + framework-agnostic `./core`) and create/update the relevant ADR under `docs/adr/` documenting the framework-agnostic core split. | Files: `CONTEXT.md`, `docs/adr/` | Verify: `flow context check`