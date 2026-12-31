---
name: verify-app
description: Deterministic build, test, visual, and data integrity verification before reporting task completion.
---

# Verify App Skill

Run this checklist before declaring any non-trivial code change complete:

1. **Static Checks**: Run typecheck and linter on touched packages.
2. **Automated Tests**: Run unit and integration suites. If fixing a bug, prove the new test fails on the unpatched code (revert-to-red check) before accepting the green run.
3. **Runtime / Visual Inspection**: Start the local preview or render a headless screenshot for UI changes; confirm no console errors, broken layout, or text clipping.
4. **Data Safety (Batch / Migration Tasks)**: Record row count and sample checksum before mutation; compare after mutation and abort on unexpected delta.
5. **Diff Audit**: Run `git diff --stat` and verify no protected files (`.env*`, migrations, unrelated modules) were silently altered.
