# Spec: Make `@gi4nks/ant/core` importable from `node_modules` under plain Node (e.g. Node 22 in flowstate running compiled JS) without `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`, by pointing the `./core` export at tsup-compiled artifacts instead of raw TypeScript source. The `"."` export stays byte-for-byte unchanged so Next.js consumers are unaffected.

- **Date**: 2026-12-26 09:09:28 +0000
- **Branch**: flow/add-a-framework-agnostic-core-su-20261226
- **Status**: Completed (3/3 tasks)

## Goal

Make `@gi4nks/ant/core` importable from `node_modules` under plain Node (e.g. Node 22 in flowstate running compiled JS) without `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`, by pointing the `./core` export at tsup-compiled artifacts instead of raw TypeScript source. The `"."` export stays byte-for-byte unchanged so Next.js consumers are unaffected.

## Non-Negotiable Constraints

- Do NOT touch the `"."` entry in `package.json` `exports` (Next.js consumers rely on source imports of `./src/index.ts`).
- Do NOT modify `archive/` or any consumer repo (flowstate is fixed separately via release).
- Keep the Core API public surface identical (`signToken`, `verifyToken`, hashing, config resolution — everything `src/core/index.ts` re-exports).
- ESM/TS conventions per monorepo AGENTS.md; use surgical edits, not full-file rewrites, except where noted.
- Global lint/full-suite checks belong to `flow complete`, not per-task `Verify:`.

## Tasks

- [x] **T1**: Build compiled core artifacts and repoint `./core` export. Update `package.json`: `build` script → `tsup src/index.ts src/core/index.ts --format cjs,esm --dts`; `exports["./core"]` → `{"types": "./dist/core.d.ts", "import": "./dist/core.mjs", "require": "./dist/core.js"}`. Leave `"."` export and `main`/`module`/`types` root fields untouched. | Files: `package.json` | Verify: `npm run build && ls dist/core.mjs dist/core.js dist/core.d.ts`
- [x] **T2**: Add a deterministic plain-Node import test for the built `./core` export. New test (e.g. `src/core/export.test.ts` using `node:child_process` to run `node --input-type=module -e "import('./dist/core.mjs')..."`) asserting the ESM bundle loads and exposes a known export (e.g. `signToken` is a function), proving no `.ts` source path is loaded by plain Node. | Files: `src/core/export.test.ts` | Verify: `npm run build && npx vitest run src/core/export.test.ts`
- [x] **T3**: Context sync — update `CONTEXT.md` (Core API section: note that `./core` resolves to compiled `dist/core.*` artifacts via tsup, `"."` remains source-based for Next.js) and create `docs/adr/002-core-subpath-compiled-export.md` (supersedes nothing; records why `./core` ships compiled JS instead of TS source, given `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). Replace-don't-append, keep CONTEXT.md under budget. | Files: `CONTEXT.md`, `docs/adr/002-core-subpath-compiled-export.md` | Verify: `flow context check`

## Execution Log

# Progress Log

## Goal
Add a framework-agnostic `./core` subpath export to `@gi4nks/ant` (/srv/data/Projects/github/gi4nks/commons/ant) so non-Next.js Node/Hono apps (flowstate) can reuse the existing JWT/bcrypt primitives without importing `next/headers`. Inspect first: `package.json`, `src/index.ts`, `src/core/{auth,token,password,types,env}.ts`. Surgical changes: 1. Add `src/core/index.ts` re-exporting only the framework-agnostic core modules: `./types`, `./auth`, `./token`, `./password` (do NOT re-export `./env` unless needed; do NOT import anything from `src/next/*`). 2. Extend `package.json` `exports` with: `"./core": { "types": "./src/core/index.ts", "import": "./src/core/index.ts", "require": "./src/core/index.ts" }` keeping the existing `"."` export completely unchanged (no breaking change for Next.js consumers). 3. Add a small deterministic test (Vitest) importing from `@gi4nks/ant/core` (or `../src/core/index.ts`) and asserting `signToken`, `verifyToken`, `verifyPassword`, `safeCompare`, `resolveConfig`, `checkCredentials` are exported and work, without pulling in `next/headers`. 4. Verify with `npm test && npm run lint && npm run build`. `flow complete` will commit, merge, push to `origin` and `gitea`.

Next task: done

## T1 — Create `src/core/index.ts` re-exporting only framework-agnostic core modules (`export * from './types'; export * from './auth'; export * from './token'; export * from './password';`), with no imports from `src/next/*` or `./env`. [2026-12-26 08:14:38]
- **Verify**: `npx tsc --noEmit && ! grep -R "next/" src/core/index.ts` passed (auto-verified by `flow`).

## T2 — Extend `package.json` `exports` by adding a `"./core"` entry: `{ "types": "./src/core/index.ts", "import": "./src/core/index.ts", "require": "./src/core/index.ts" }`, keeping the existing `"."` export unchanged. [2026-12-26 08:15:30]
- **Verify**: `node -e "const e=require('./package.json').exports; if(!e['.']['import'].includes('src/index.ts')) process.exit(1); if(!e['./core']['import'].includes('src/core/index.ts')) process.exit(1); console.log('exports OK')"` passed (auto-verified by `flow`).

## T3 — Add deterministic Vitest test `src/core/index.test.ts` importing from `./index` (the core barrel) asserting `signToken`, `verifyToken`, `verifyPassword`, `safeCompare`, `resolveConfig`, `checkCredentials` are exported and work end-to-end (sign a token with the resolved `secretBytes`, verify it back; bcrypt-hash + `verifyPassword`; `safeCompare` true/false; `checkCredentials` true/false), and that the module never loads `next/headers` (assert no `next` import via a static read of `src/core/index.ts`). [2026-12-26 08:17:41]
- **Verify**: `npx vitest run src/core/index.test.ts && npx tsc --noEmit` passed (auto-verified by `flow`).

## T4 — Context-sync (docs): the new `./core` subpath is a public API/module-boundary change — replace-don't-append CONTEXT.md summary of the ant package surface (root Next.js API + framework-agnostic `./core`) and create/update the relevant ADR under `docs/adr/` documenting the framework-agnostic core split. [2026-12-26 08:20:11]
- **Verify**: `flow context check` passed (auto-verified by `flow`).

## Cycle completion [2026-12-26]
- **Commit**: `35cfa01` chore: commit flow plan/progress docs and add missing @eslint/js devDependency for lint gate (on `flow/add-a-framework-agnostic-core-su-20261226`, on top of T1–T4 commits `161ff9d`..`c3d229e`)
- **Verification**: `npx tsc --noEmit` ✅, `npm run lint` ✅ (0 errors, 8 warnings), `npm test` ✅ (27/27)
- **Push**: ✅ pushed to `origin` and `gitea` (`flow/add-a-framework-agnostic-core-su-20261226`)
- **Deploy**: No deploy target configured; skipped deploy.

## T1 — Build compiled core artifacts and repoint `./core` export. Update `package.json`: `build` script → `tsup src/index.ts src/core/index.ts --format cjs,esm --dts`; `exports["./core"]` → `{"types": "./dist/core.d.ts", "import": "./dist/core.mjs", "require": "./dist/core.js"}`. Leave `"."` export and `main`/`module`/`types` root fields untouched. [2026-12-26 09:02:38]
- **Verify**: `npm run build && ls dist/core.mjs dist/core.js dist/core.d.ts` passed (auto-verified by `flow`).

## T2 — Add a deterministic plain-Node import test for the built `./core` export. New test (e.g. `src/core/export.test.ts` using `node:child_process` to run `node --input-type=module -e "import('./dist/core.mjs')..."`) asserting the ESM bundle loads and exposes a known export (e.g. `signToken` is a function), proving no `.ts` source path is loaded by plain Node. [2026-12-26 09:07:07]
- **Verify**: `npm run build && npx vitest run src/core/export.test.ts` passed (auto-verified by `flow`).

## T3 — Context sync — update `CONTEXT.md` (Core API section: note that `./core` resolves to compiled `dist/core.*` artifacts via tsup, `"."` remains source-based for Next.js) and create `docs/adr/002-core-subpath-compiled-export.md` (supersedes nothing; records why `./core` ships compiled JS instead of TS source, given `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). Replace-don't-append, keep CONTEXT.md under budget. [2026-12-26 09:09:28]
- **Verify**: `flow context check` passed (auto-verified by `flow`).
