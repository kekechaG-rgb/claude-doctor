# Project Engineering Rules (Lean 2027 Baseline)

## Commands
- Install: `pnpm install`
- Typecheck: `pnpm typecheck`
- Test: `pnpm test`
- Build: `pnpm build`

## Architecture Boundaries
- Keep domain logic in `src/core/` pure and side-effect free.
- All external I/O goes through adapters in `src/adapters/`.
- Never edit generated migrations in `db/migrations/` or secrets in `.env*`.

## Verification Contract
- Do not claim a task is complete until `pnpm typecheck` and `pnpm test` pass on the final diff.
- For UI or visual work, capture a live render and inspect layout before reporting done.
- For batch data or schema operations, verify row counts and checksums before and after mutation; stop on mismatch.

## Skills (Load On Demand)
- Full end-to-end startup and verification flow: `.claude/skills/verify-app/SKILL.md`
- Detailed release checklist and PR formatting live in `.claude/skills/`, not in this file.

## Hygiene
- Keep this file under 120 lines. Move multi-step tutorials into Skills.
- Run `/doctor prompt-audit` after every major model upgrade and prune obsolete workarounds.
