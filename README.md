# claude-doctor

**Don't just prompt. Audit your Claude Code harness.**

Live Web Auditor (100% client-side, zero uploads): **https://kekechaG-rgb.github.io/claude-doctor/**

A 100% client-side, zero-dependency configuration auditor and **2027 Minimal 6-Piece Starter Kit** for Claude Code and Opus 5.6. Runs locally in your browser with zero network calls and zero telemetry.

---

## Why This Exists (End-of-2026 Verified Pitfalls)

1. **`CLAUDE.md` Bloat (> 200 lines)** — Long root instructions inflate fixed prompt-cache overhead and drown out task-specific context. Move multi-step workflows into `.claude/skills/*/SKILL.md` and run `/doctor prompt-audit` after model upgrades.
2. **Silent 2-Generation Downgrade (`switchModelsOnFlag`)** — Claude Code defaults to `"switchModelsOnFlag": true`. When safety classifiers trip mid-task, sessions can silently fall back from Opus 5.6 / Fable 5.2 to legacy `claude-opus-5` while still draining 5.6 quota.
3. **Missing `Stop` Hook Gate & Loop Hazards** — Prompt-only reminders ("please run tests") are soft constraints. Wire a deterministic test script into `.claude/settings.json` `hooks.Stop` (`exit 2` on failure) and guard against infinite loops with `stop_hook_active`.
4. **`autoMode` `$defaults` Footgun & Scope Mixing** — Omitting `"$defaults"` inside `autoMode.allow` or `autoMode.soft_deny` wipes built-in safety rules. `autoMode` belongs in `~/.claude/settings.json` (project `.claude/settings.json` ignores it); lock sensitive folders with hard `Edit(...)` deny rules in project settings.
5. **Opus 5.6 Rule Paranoia & Legacy Workarounds** — Stacked all-caps prohibitions (`NEVER`, `MUST NOT`) and leftover Claude 3.5 / Opus 4 patches trigger over-compliance token burn and contradictions.
6. **Batch Data Integrity & Security Hygiene** — Require pre/post row-count and checksum checks on batch mutations, keep Claude Desktop updated, and verify ZDR requirements for regulated repos.
7. **Opus 5.5 -> 5.6 Effort Level Silent Reset (`effortLevel`)** — *(Added in v1.1 from community feedback by `@parasdevlog`)* Effort levels saved for Opus 5.5 do not carry over to 5.6, so upgraded sessions silently start at `medium` and feel weaker on hard tasks. Explicitly lock `"effortLevel": "high"` (or `CLAUDE_CODE_EFFORT_LEVEL=high`) in `~/.claude/settings.json`.

---

## Quick Start

### Option 1: Open the Web Auditor Locally
No build step required:

```bash
open index.html
# or serve locally
python3 -m http.server 8787
```

Supports bilingual **中文 / English** switching, 1-click file import, live health scoring (`0–100`), auto-generated patched `settings.json`, and downloadable installer scripts.

### Option 2: Copy the 2027 Minimal 6-Piece Starter Kit Directly
All 6 files live under [`starter-kit/`](./starter-kit/):

1. `starter-kit/CLAUDE.md` — Lean project anchor (< 40 lines)
2. `starter-kit/user-settings.json` — Merge into `~/.claude/settings.json` (`switchModelsOnFlag: false` + safe `autoMode`)
3. `starter-kit/project-settings.json` — Copy to `.claude/settings.json` (hard `Edit(...)` denies + `Stop` hook)
4. `starter-kit/stop-verify.sh` — Copy to `.claude/hooks/stop-verify.sh` (`chmod +x`)
5. `starter-kit/verify-app/SKILL.md` — Copy to `.claude/skills/verify-app/SKILL.md`
6. `starter-kit/core-4-prompts.md` — 4 battle-tested engineering prompts (Pre-Task Interview, Dual-Subagent Falsification, Pre-Diff Risk Audit, and Anti-Overfitting `1b` CI Guardrail)

---

## Run Engine Tests

```bash
node test-audit.js
```

## Sources & Credits
Distilled from public engineering notes by Addy Osmani, Sholto Douglas, Boris Cherny, METR, Microsoft Research (`Freehand`), and community audits. Built and maintained by [@GenggengAGI](https://x.com/GenggengAGI).
