# Spec: Regenerate the repository context layer for `commons/ant`: a concise `CONTEXT.md` (architecture, shared helpers, domain invariants, ADR index) derived strictly from the current codebase/git history, plus new evidenced ADRs under `docs/adr/` and a short "Exports" note in `README.md`. Documentation-only; no application code, tests, or config changes.

- **Date**: 2026-12-26 09:22:27 +0000
- **Branch**: flow/generate-the-repository-context-20261226
- **Status**: Completed (2/2 tasks)

## Goal

Regenerate the repository context layer for `commons/ant`: a concise `CONTEXT.md` (architecture, shared helpers, domain invariants, ADR index) derived strictly from the current codebase/git history, plus new evidenced ADRs under `docs/adr/` and a short "Exports" note in `README.md`. Documentation-only; no application code, tests, or config changes.

## Non-Negotiable Constraints

- Only touch `CONTEXT.md`, `README.md`, and `docs/adr/*.md`. Do NOT modify application code, tests, build/config files, `.flow.toml`, `docs/specs/*`, `PLAN.md` (after this phase), or `PROGRESS.md`.
- Replace-don't-append for `CONTEXT.md`; keep it <100 lines and <2000 tokens.
- Every ADR decision must be evidenced from the codebase or git history; mark inferred rationales explicitly. Do not fabricate decisions.
- Existing `docs/adr/001` (framework-agnostic core) and `002` (compiled `./core` subpath) are kept as-is; new ADRs start at 003 with standard sections (Status, Date from git log or 'unknown', Context, Decision, Consequences, Scope/Files).
- Prefer surgical edits over full rewrites where practical (README gets an appended "Exports" section only).
- Facts to verify, not assume: package version is 2.0.1 in `package.json` (summary says 2.0.0 — trust the file); exports map (root = TS source, `./core` = `dist/core.mjs`/`.js`); dual remotes `origin`/`gitea`; consumers include sunflower, napoleon, rino, flowstate.
- Full verification (lint, tests, `flow complete --bump patch -y`) is left to `flow complete`.

## Tasks

- [x] **T1**: Add new ADRs `003` (HS256 JWT via `jose` + bcrypt password core, evidenced by `src/core/token.ts`, `src/core/password.ts`, `src/core/auth.ts`) and `004` (dual-remote GitHub/Gitea release flow with semantic-release, evidenced by `git remote -v`, `.github/workflows/release.yml`, `package.json` release config); gather dates/rationale via `git log --oneline` first and mark inferences. | Files: docs/adr/003-hs256-jwt-bcrypt-core.md, docs/adr/004-dual-remote-release-flow.md | Verify: `test -f docs/adr/003-hs256-jwt-bcrypt-core.md && test -f docs/adr/004-dual-remote-release-flow.md && grep -L '## Decision' docs/adr/00[34]*.md | wc -l | grep -q '^0$'`
- [x] **T2**: Rewrite `CONTEXT.md` (architecture: entry points, `.` vs `./core` exports, token/cookie flow, env config; shared helpers; domain invariants: secret handling, HS256, secure cookie flags, mandatory password hash in prod / no plaintext in prod; ADR index listing all ADRs incl. new 003/004) and append a short "Exports" section to `README.md` (`.` = Next.js session/cookies/middleware from TS source; `./core` = compiled `dist/core.mjs`/`dist/core.js`, requires `npm run build` to produce gitignored `dist/` before copying into non-Next.js consumers such as flowstate). | Files: CONTEXT.md, README.md | Verify: `flow context check`

## Execution Log

# Progress Log

## Goal
Generate the repository context layer (CONTEXT.md and ADRs) for `commons/ant` (/srv/data/Projects/github/gi4nks/commons/ant) strictly from the CURRENT codebase and git history. Documentation-only: do NOT modify application code, tests, build/config files, `.flow.toml`, or historical `docs/specs/*`; do NOT edit PLAN.md/PROGRESS.md; leave full verification to `flow complete`. Project summary (verify against actual files, do not invent): shared TypeScript package `@gi4nks/ant` (v2.0.0) providing local-first JWT authentication via `jose` (HS256 `signToken`/`verifyToken`), bcrypt password verification (`verifyPassword`, `safeCompare`), Next.js cookie/middleware/session helpers (`src/next/*`, `AntAuth`), and a framework-agnostic `./core` subpath export consumed by non-Next.js apps such as flowstate. Local `file:` dependency used by sunflower, napoleon, rino and others; dual remotes `origin` (GitHub) and `gitea` (platone). 1. Inspect: `git log --oneline --stat`, `git tag -l`, AGENTS.md, README.md, package.json, src/index.ts, src/core/*, src/next/*, tests/*, and any existing CONTEXT.md/docs/adr/*. 2. Write (replace-don't-append) a concise `CONTEXT.md` (<100 lines, <2000 tokens) with: Architecture (entry points and `./core` vs `.` exports, token/cookie flow, config/env), Shared Helpers (reuse first), Domain Invariants (secret handling, HS256, cookie flags, production password-hash rule, no plaintext in prod), and an ADR index listing every ADR created in step 3. Run `flow context check` until it passes. Also update `README.md` with a short "Exports" note: `.` (Next.js session/cookies/middleware, TS source) vs `./core` (compiled framework-agnostic `dist/core.mjs`/`dist/core.js`, requires `npm run build` to generate gitignored `dist/` before copying the package into non-Next.js consumers such as flowstate). 3. Create concise English ADRs under `docs/adr/` with next sequential numbers, standard sections (Status, Date from git log or 'unknown', Context, Decision, Consequences, Scope/Files; mark inferred rationales explicitly). Cover 2–4 evidenced decisions: HS256 JWT + bcrypt core, Next.js cookie/middleware session layer, framework-agnostic `./core` compiled export (and the gitignored `dist/` build requirement for consumers), dual-remote release flow. Do NOT fabricate decisions. 4. Verify with `flow context check` and confirm that only CONTEXT.md and docs/adr/* were touched by your tasks. `flow complete --bump patch -y` will archive the spec, merge, push and check health.

Next task: done

## T1 — Add new ADRs `003` (HS256 JWT via `jose` + bcrypt password core, evidenced by `src/core/token.ts`, `src/core/password.ts`, `src/core/auth.ts`) and `004` (dual-remote GitHub/Gitea release flow with semantic-release, evidenced by `git remote -v`, `.github/workflows/release.yml`, `package.json` release config); gather dates/rationale via `git log --oneline` first and mark inferences. [2026-12-26 09:20:32]
- **Verify**: `test -f docs/adr/003-hs256-jwt-bcrypt-core.md && test -f docs/adr/004-dual-remote-release-flow.md && grep -L '## Decision' docs/adr/00[34]*.md | wc -l | grep -q '^0$'` passed (auto-verified by `flow`).

## T2 — Rewrite `CONTEXT.md` (architecture: entry points, `.` vs `./core` exports, token/cookie flow, env config; shared helpers; domain invariants: secret handling, HS256, secure cookie flags, mandatory password hash in prod / no plaintext in prod; ADR index listing all ADRs incl. new 003/004) and append a short "Exports" section to `README.md` (`.` = Next.js session/cookies/middleware from TS source; `./core` = compiled `dist/core.mjs`/`dist/core.js`, requires `npm run build` to produce gitignored `dist/` before copying into non-Next.js consumers such as flowstate). [2026-12-26 09:22:27]
- **Verify**: `flow context check` passed (auto-verified by `flow`).
