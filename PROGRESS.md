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
