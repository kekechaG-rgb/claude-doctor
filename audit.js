(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ClaudeDoctor = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STARTER_FILES = {
    claudeMd: `# Project Engineering Rules (Lean 2027 Baseline)

## Commands
- Install: \`pnpm install\`
- Typecheck: \`pnpm typecheck\`
- Test: \`pnpm test\`
- Build: \`pnpm build\`

## Architecture Boundaries
- Keep domain logic in \`src/core/\` pure and side-effect free.
- All external I/O goes through adapters in \`src/adapters/\`.
- Never edit generated migrations in \`db/migrations/\` or secrets in \`.env*\`.

## Verification Contract
- Do not claim a task is complete until \`pnpm typecheck\` and \`pnpm test\` pass on the final diff.
- For UI or visual work, capture a live render and inspect layout before reporting done.
- For batch data or schema operations, verify row counts and checksums before and after mutation; stop on mismatch.

## Skills (Load On Demand)
- Full end-to-end startup and verification flow: \`.claude/skills/verify-app/SKILL.md\`
- Detailed release checklist and PR formatting live in \`.claude/skills/\`, not in this file.

## Hygiene
- Keep this file under 120 lines. Move multi-step tutorials into Skills.
- Run \`/doctor prompt-audit\` after every major model upgrade and prune obsolete workarounds.
`,

    userSettings: `{
  "switchModelsOnFlag": false,
  "effortLevel": "high",
  "autoMode": {
    "allow": [
      "$defaults",
      "Read",
      "Glob",
      "Grep",
      "Bash(pnpm test*)",
      "Bash(pnpm typecheck*)"
    ],
    "soft_deny": [
      "$defaults",
      "Bash(rm -rf*)",
      "Bash(git push --force*)",
      "Bash(curl * | sh*)"
    ]
  }
}
`,

    projectSettings: `{
  "permissions": {
    "deny": [
      "Edit(.env*)",
      "Edit(secrets/**)",
      "Edit(db/migrations/**)"
    ]
  },
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash .claude/hooks/stop-verify.sh"
          }
        ]
      }
    ]
  }
}
`,

    stopHookScript: `#!/usr/bin/env bash
set -euo pipefail

# Read hook payload from stdin to guard against infinite Stop-hook loops
PAYLOAD="$(cat || true)"
if printf '%s' "$PAYLOAD" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

# Only run fast deterministic checks so every turn stays snappy
if [ -f package.json ]; then
  if ! npm run -s test >/tmp/claude-stop-test.log 2>&1; then
    echo "Stop gate blocked: tests are failing. Inspect output and fix before finishing:" >&2
    tail -n 30 /tmp/claude-stop-test.log >&2
    exit 2
  fi
fi

exit 0
`,

    verifySkill: `---
name: verify-app
description: Deterministic build, test, visual, and data integrity verification before reporting task completion.
---

# Verify App Skill

Run this checklist before declaring any non-trivial code change complete:

1. **Static Checks**: Run typecheck and linter on touched packages.
2. **Automated Tests**: Run unit and integration suites. If fixing a bug, prove the new test fails on the unpatched code (revert-to-red check) before accepting the green run.
3. **Runtime / Visual Inspection**: Start the local preview or render a headless screenshot for UI changes; confirm no console errors, broken layout, or text clipping.
4. **Data Safety (Batch / Migration Tasks)**: Record row count and sample checksum before mutation; compare after mutation and abort on unexpected delta.
5. **Diff Audit**: Run \`git diff --stat\` and verify no protected files (\`.env*\`, migrations, unrelated modules) were silently altered.
`,

    corePrompts: `# 4 High-Leverage Engineering Prompts (2027 Edition)

## 1. Pre-Task Interview (Before Complex Implementation)
> Before writing any code, interview me about the requirements, edge cases, non-goals, and failure modes of this task. Ask concise, concrete questions in one batch. Do not start editing until I confirm the spec.

## 2. Isolated Dual-Subagent Falsification (Adversarial Review)
> Spawn two independent read-only review passes on this diff:
> Pass A: Hunt strictly for edge-case bugs, silent data loss, race conditions, and unverified assumptions.
> Pass B: Check scope creep, unnecessary abstractions, and simpler ways to solve the same problem using existing codebase utilities.
> Report only concrete findings with file paths and line numbers.

## 3. Pre-Diff Risk & Unverified Assumptions Audit
> Before I review this PR, list:
> 1. What you directly executed and verified (with exact commands and pass/fail results).
> 2. What you did NOT verify (env paths, external APIs, edge states).
> 3. The 3 highest-risk failure modes if this ships today.

## 4. Brownfield CI Guardrail (Anti-Overfitting Variant)
> Audit recent production incidents and merged bug-fix commits in this repo. Propose 1 high-signal deterministic guardrail test or lint rule that catches a recurring bug class.
> Verification constraint:
> 1. Confirm the guardrail fails when reverting the historical fix (revert-to-red).
> 2. Validate it against at least 3 months of holdout commits so it catches real regressions without false positives.
`
  };

  const SAMPLE_PRESETS = {
    bloated: {
      claudeMd: `# Legacy Engineering Handbook (Do Not Delete Anything!)
# Last updated for Claude 3.5 Sonnet & Opus 4

## CRITICAL GLOBAL RULES
- NEVER write buggy code. NEVER make assumptions. NEVER skip reading every file in the repo.
- MUST NOT touch any file without asking 3 times. ABSOLUTELY FORBIDDEN to use deprecated syntax.
- 绝对禁止在任何情况下修改配置文件，严禁跳过代码审查，绝对不要编造任何变量名。
- NEVER ignore lint warnings. MUST NOT leave TODOs. NEVER output markdown tables when writing logs.
- Always act as a 10x principal engineer. Always think step by step. Always double check everything.
- When using claude-3-5-sonnet or claude-opus-4, remember to manually restate the entire file tree before each edit.

## Git & PR Workflow (Copied from Confluence)
1. Checkout main and pull latest changes from origin.
2. Create a branch named feat/your-name-ticket-id-short-description.
3. Run yarn install in root, packages/web, packages/api, packages/shared, packages/cli.
4. Make sure prettier is configured with singleQuote true, trailingComma all, printWidth 100.
5. Rebase onto main before opening a PR.
6. Write a 5-paragraph PR description covering motivation, design alternatives, rollout plan, rollback plan, and metrics.
7. Wait for 2 approvals from CODEOWNERS before merging.
8. Delete local and remote branch after squash merge.
9. Post the PR link in #engineering-releases on Slack.
10. Update the Jira ticket status from In Progress to Ready for QA.

## Full API Style Guide (Inlined Instead of Skill)
- All REST endpoints must start with /api/v2/.
- Return JSON with keys: success, data, error, requestId, timestamp, region, traceId.
- Always validate request body with Zod schemas in src/schemas/.
- Never return raw database errors to clients.
- Use camelCase for JSON fields and snake_case for Postgres columns.
- Always paginate list endpoints with cursor and limit (max 100).
- Log every incoming request with method, path, latencyMs, userId, orgId.
- Add retry with exponential backoff on 429 and 503 responses.
- NEVER log PII or auth headers.
- MUST NOT use SELECT * in any SQL query.
- NEVER mutate input objects in place.
- Always wrap multi-table writes in a database transaction.

## Frontend Component Checklist
- Use functional components only.
- Put styles in CSS modules.
- Memoize expensive selectors with useMemo.
- NEVER use inline styles except for dynamic transforms.
- Always add aria-label to icon-only buttons.
- Test desktop 1440px, tablet 768px, and mobile 375px viewports.
- Avoid prop drilling deeper than 3 levels.
- Keep components under 250 lines.
- Always handle loading, empty, and error states explicitly.

## Database Migration & Batch Data Operations
- Run bulk update scripts directly against staging datasets when testing data fixes.
- Batch clean user records if malformed rows appear during migration.
- Always keep migrations backwards compatible with the previous deployment.
- Never drop a column in the same release that removes code references to it.
- Backfill large tables in chunks of 5000 rows.

## Legacy Workarounds from 2024-2025
- Claude 3.5 Sonnet sometimes forgets TypeScript strict null checks; ALWAYS repeat the tsconfig rules in every response.
- Opus 4.1 sometimes truncates long files; NEVER edit files over 300 lines in one call.
- Do not use MCP server #1-#14 unless explicitly requested, keep all 18 MCP servers connected at startup just in case.
- Remember to manually format JSON with 2 spaces.
- Always run tests? Wait: skip running tests on small refactors to save time, unless the user asks.
- Actually ALWAYS run the entire test suite after every single 1-line edit.

## Extra Notes & Scratchpad
` + Array.from({ length: 145 }, (_, i) => `- Legacy rule #${i + 1}: ALWAYS check service module ${i + 1} before editing shared utilities and NEVER bypass review gate ${i + 1}.`).join('\n'),

      settingsJson: `{
  "switchModelsOnFlag": true,
  "autoMode": {
    "allow": [
      "Read",
      "Bash(npm test*)"
    ],
    "soft_deny": [
      "Bash(rm -rf*)"
    ]
  },
  "permissions": {
    "allow": [
      "Bash(*)"
    ]
  }
}`
    },

    clean: {
      claudeMd: STARTER_FILES.claudeMd,
      settingsJson: `{
  "switchModelsOnFlag": false,
  "effortLevel": "high",
  "autoMode": {
    "allow": [
      "$defaults",
      "Read",
      "Glob",
      "Grep",
      "Bash(pnpm test*)"
    ],
    "soft_deny": [
      "$defaults",
      "Bash(rm -rf*)",
      "Bash(git push --force*)"
    ]
  },
  "permissions": {
    "deny": [
      "Edit(.env*)",
      "Edit(secrets/**)",
      "Edit(db/migrations/**)"
    ]
  },
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash .claude/hooks/stop-verify.sh"
          }
        ]
      }
    ]
  }
}`
    }
  };

  function countLines(text) {
    if (!text || !text.trim()) return 0;
    return text.replace(/\r\n/g, '\n').split('\n').length;
  }

  function estimateTokens(text) {
    if (!text) return 0;
    const cjk = (text.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g) || []).length;
    const nonCjk = text.length - cjk;
    return Math.round(cjk * 1.35 + nonCjk / 3.8);
  }

  function parseJsonSafe(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) {
      return { ok: true, empty: true, data: null, error: null };
    }
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, empty: false, data: null, error: 'Root value must be a JSON object.' };
      }
      return { ok: true, empty: false, data: parsed, error: null };
    } catch (err) {
      return { ok: false, empty: false, data: null, error: err.message };
    }
  }

  function auditConfig(input) {
    const claudeMd = (input && input.claudeMd) || '';
    const settingsRaw = (input && input.settingsJson) || '';
    const scope = (input && input.scope) || 'auto'; // 'auto' | 'user' | 'project'

    const lines = countLines(claudeMd);
    const tokens = estimateTokens(claudeMd);
    const jsonState = parseJsonSafe(settingsRaw);
    const settings = jsonState.ok && jsonState.data ? jsonState.data : null;

    const checks = [];

    // -------------------------------------------------------------------------
    // CHECK 01: CLAUDE.md Length & Bloat (> 200 lines)
    // -------------------------------------------------------------------------
    const skillRefRegex = /(\.claude\/skills|SKILL\.md|\/verify|skills\/)/i;
    const hasSkillOffload = skillRefRegex.test(claudeMd);

    if (lines === 0) {
      checks.push({
        id: '01',
        key: 'claude_md_length',
        severity: 'warn',
        penalty: 10,
        title: {
          zh: 'CLAUDE.md 为空，缺少最小工程锚点',
          en: 'CLAUDE.md is empty (missing minimal project anchor)'
        },
        evidence: {
          zh: '当前 0 行（约 0 tokens）。建议保留 40–120 行精简命令、边界与验证契约。',
          en: 'Currently 0 lines (~0 tokens). Keep a lean 40–120 line baseline with commands, boundaries, and verification contract.'
        },
        why: {
          zh: '完全空白会让 Agent 每轮靠猜测项目命令和目录边界，浪费探索 token。',
          en: 'Without a minimal anchor, the agent guesses build/test commands and boundaries on every session.'
        },
        fix: {
          zh: '切到「2027 极简 6 件套」标签页，直接复制 50 行以内的精简 CLAUDE.md 模板。',
          en: 'Copy the lean ~50-line CLAUDE.md baseline from the 2027 Starter Kit tab.'
        }
      });
    } else if (lines > 200) {
      checks.push({
        id: '01',
        key: 'claude_md_length',
        severity: 'critical',
        penalty: 18,
        title: {
          zh: 'CLAUDE.md 严重超长，正在稀释指令注意力并拖垮缓存',
          en: 'CLAUDE.md exceeds 200 lines (context bloat & rule dilution)'
        },
        evidence: {
          zh: `当前 ${lines} 行（约 ${tokens} tokens），超出推荐上限 200 行达 ${lines - 200} 行${hasSkillOffload ? '' : '，且未发现将长流程拆入 .claude/skills/'}。`,
          en: `Currently ${lines} lines (~${tokens} tokens) — ${lines - 200} lines over the 200-line ceiling${hasSkillOffload ? '' : ', with no .claude/skills/ offload detected'}.`
        },
        why: {
          zh: 'Addy Osmani 建议把 CLAUDE.md 严格压在 200 行内；过长文档会显著抬高固定前缀成本，还会让 Opus 5.6 在相互冲突的旧规则里打转。',
          en: 'Addy Osmani recommends keeping CLAUDE.md under ~200 lines; bloated root instructions increase fixed token drag and cause frontier models to trip over stale rules.'
        },
        fix: {
          zh: '把多步操作流程、API 风格手册和发布清单拆进 `.claude/skills/*/SKILL.md` 按需加载，只保留核心命令、不可逾越边界和验证契约。',
          en: 'Move multi-step workflows, style guides, and release checklists into `.claude/skills/*/SKILL.md` for on-demand loading; keep only commands, hard boundaries, and verification rules.'
        }
      });
    } else if (lines > 140) {
      checks.push({
        id: '01',
        key: 'claude_md_length',
        severity: 'warn',
        penalty: 8,
        title: {
          zh: 'CLAUDE.md 接近 200 行警戒线',
          en: 'CLAUDE.md is approaching the 200-line threshold'
        },
        evidence: {
          zh: `当前 ${lines} 行（约 ${tokens} tokens）。处于 140–200 行警戒区间。`,
          en: `Currently ${lines} lines (~${tokens} tokens), within the 140–200 line caution band.`
        },
        why: {
          zh: '接近上限时新增业务规则极易突破 200 行，建议提前用 `/doctor prompt-audit` 做瘦身。',
          en: 'Any new project conventions will quickly push this past 200 lines; run `/doctor prompt-audit` to prune proactively.'
        },
        fix: {
          zh: '将超过 15 行的流程性说明迁移到 `.claude/skills/`，保持主文件在 120 行以内。',
          en: 'Move any procedure longer than 15 lines into `.claude/skills/` to stay comfortably under 120 lines.'
        }
      });
    } else {
      checks.push({
        id: '01',
        key: 'claude_md_length',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: 'CLAUDE.md 篇幅克制，符合极简基线',
          en: 'CLAUDE.md length is lean and disciplined'
        },
        evidence: {
          zh: `当前 ${lines} 行（约 ${tokens} tokens），低于 200 行上限${hasSkillOffload ? '，且已使用 Skills 分层加载' : ''}。`,
          en: `Currently ${lines} lines (~${tokens} tokens), well under the 200-line ceiling${hasSkillOffload ? ' with Skills offloading detected' : ''}.`
        },
        why: {
          zh: '精简的根配置文件让模型专注当前任务，降低前缀 token 损耗与规则干扰。',
          en: 'A concise root file minimizes token overhead and avoids drowning out task-specific instructions.'
        },
        fix: {
          zh: '保持现状；每次大版本模型升级后运行一次 `/doctor prompt-audit` 即可。',
          en: 'Maintain this baseline and run `/doctor prompt-audit` after each major model upgrade.'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 02: switchModelsOnFlag Silent 2-Gen Downgrade
    // -------------------------------------------------------------------------
    if (!jsonState.ok) {
      checks.push({
        id: '02',
        key: 'switch_models_on_flag',
        severity: 'critical',
        penalty: 20,
        title: {
          zh: 'settings.json 语法错误，无法检查静默降级开关',
          en: 'Invalid JSON in settings.json — cannot verify silent downgrade switch'
        },
        evidence: {
          zh: `JSON 解析失败：${jsonState.error}`,
          en: `JSON parse error: ${jsonState.error}`
        },
        why: {
          zh: '损坏的 settings.json 会导致 Claude Code 回退到默认配置，包含默认的静默模型降级。',
          en: 'Malformed settings.json causes Claude Code to fall back to defaults, including silent model downgrade.'
        },
        fix: {
          zh: '修复 JSON 语法错误（常见原因：尾逗号或注释），并在 `~/.claude/settings.json` 中显式设置 `"switchModelsOnFlag": false`。',
          en: 'Fix the JSON syntax error (remove trailing commas or comments) and explicitly set `"switchModelsOnFlag": false` in `~/.claude/settings.json`.'
        }
      });
    } else if (scope === 'project' && (!settings || !('switchModelsOnFlag' in settings))) {
      checks.push({
        id: '02',
        key: 'switch_models_on_flag',
        severity: 'warn',
        penalty: 6,
        title: {
          zh: '项目级配置未见 switchModelsOnFlag，请核对全局配置',
          en: 'Project scope selected: verify switchModelsOnFlag in user global settings'
        },
        evidence: {
          zh: '当前选择为项目级 `.claude/settings.json`，请确认全局 `~/.claude/settings.json` 已显式关闭该项。',
          en: 'Checking project `.claude/settings.json`. Confirm your user-level `~/.claude/settings.json` sets `"switchModelsOnFlag": false`.'
        },
        why: {
          zh: 'Claude Code 默认开启 `"switchModelsOnFlag": true`，触发分类器时会在任务中途静默把 Opus 5.6 降级到旧代 `claude-opus-5`，且继续扣除 5.6 额度。',
          en: 'Claude Code defaults to `"switchModelsOnFlag": true`, silently downgrading Opus 5.6 / Fable 5.2 to legacy `claude-opus-5` mid-task while still consuming 5.6 quota.'
        },
        fix: {
          zh: '在 `~/.claude/settings.json` 顶层添加 `"switchModelsOnFlag": false`，任务跑偏时随时输入 `/model` 核验。',
          en: 'Add `"switchModelsOnFlag": false` to `~/.claude/settings.json` and inspect `/model` if output quality suddenly drops.'
        }
      });
    } else if (!settings || settings.switchModelsOnFlag !== false) {
      const explicitTrue = settings && settings.switchModelsOnFlag === true;
      checks.push({
        id: '02',
        key: 'switch_models_on_flag',
        severity: 'critical',
        penalty: 20,
        title: {
          zh: '存在静默降级风险：switchModelsOnFlag 未设为 false',
          en: 'Silent 2-generation downgrade risk: switchModelsOnFlag is not false'
        },
        evidence: {
          zh: explicitTrue
            ? '检测到 `"switchModelsOnFlag": true`（显式开启静默降级）。'
            : '未配置 `switchModelsOnFlag`，Claude Code 默认按 `true` 处理。',
          en: explicitTrue
            ? 'Detected `"switchModelsOnFlag": true` explicitly enabled.'
            : 'Missing `switchModelsOnFlag` key; Claude Code defaults this flag to `true`.'
        },
        why: {
          zh: '社区实测发现开启该项后，安全分类器误触时会把 Opus 5.6 / Fable 5.2 静默切回两代前的 `claude-opus-5`，不仅代码质量骤降，还会继续按 5.6 额度扣费。',
          en: 'When safety classifiers trip under the default setting, Claude Code silently falls back from Opus 5.6 / Fable 5.2 to `claude-opus-5` mid-session while continuing to drain 5.6 quota.'
        },
        fix: {
          zh: '在 `~/.claude/settings.json` 顶层加入 `"switchModelsOnFlag": false`（已在「一键修复输出」中自动补齐）。',
          en: 'Set `"switchModelsOnFlag": false` at the top level of `~/.claude/settings.json` (ready in the Auto-Fix tab).'
        }
      });
    } else {
      checks.push({
        id: '02',
        key: 'switch_models_on_flag',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: '已关闭静默降级开关（switchModelsOnFlag: false）',
          en: 'Silent downgrade disabled (switchModelsOnFlag: false)'
        },
        evidence: {
          zh: '检测到 `"switchModelsOnFlag": false`，避免任务中途被静默切回旧代模型。',
          en: 'Verified `"switchModelsOnFlag": false`, protecting sessions against silent mid-task fallback.'
        },
        why: {
          zh: '确保复杂推理任务全程锁定目标模型，不会被分类器误触静默降级。',
          en: 'Keeps long-running engineering tasks locked to your chosen model rather than silently falling back.'
        },
        fix: {
          zh: '保持关闭；长任务中仍可偶尔运行 `/model` 复核当前会话模型。',
          en: 'Keep disabled; optionally run `/model` during long sessions to verify active model.'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 03: Stop Hook Deterministic Test Gate & Loop Guard
    // -------------------------------------------------------------------------
    const stopHooks = settings && settings.hooks && settings.hooks.Stop;
    const hasStopHook = Array.isArray(stopHooks) && stopHooks.length > 0;
    const stopHookSerialized = hasStopHook ? JSON.stringify(stopHooks) : '';
    const hasLoopGuard = /stop_hook_active|stop-verify\.sh/i.test(stopHookSerialized);
    const hasExit2OrScript = /exit\s+2|\.sh\b|test|pytest|vitest|jest|cargo\s+test|go\s+test/i.test(stopHookSerialized);

    if (!settings || !hasStopHook) {
      checks.push({
        id: '03',
        key: 'stop_hook_gate',
        severity: scope === 'user' ? 'warn' : 'critical',
        penalty: scope === 'user' ? 8 : 14,
        title: {
          zh: '缺少 Stop Hook 验证闸门，模型可能带着坏代码宣布完工',
          en: 'Missing Stop hook test gate (agent can claim done with failing tests)'
        },
        evidence: {
          zh: '未在 `hooks.Stop` 中检测到测试或验证脚本。',
          en: 'No `hooks.Stop` verification command found in settings.json.'
        },
        why: {
          zh: '只靠在 Prompt 里写「请务必跑测试」是软约束；把确定性测试脚本挂进 `.claude/settings.json` 的 `Stop` hook（失败返回 `exit 2`），才能让模型在测试通过前无法收工。',
          en: 'Prompt-only instructions are soft constraints. Wiring a deterministic test script into `.claude/settings.json` `Stop` hook (returning `exit 2` on failure) prevents premature completion.'
        },
        fix: {
          zh: '在项目 `.claude/settings.json` 配置 `hooks.Stop` 调用 `.claude/hooks/stop-verify.sh`，并在脚本内检查 `stop_hook_active` 防止触发 8 次拦截死循环。',
          en: 'Add a `hooks.Stop` entry in `.claude/settings.json` invoking `.claude/hooks/stop-verify.sh` with a `stop_hook_active` guard and `exit 2` on failure.'
        }
      });
    } else if (!hasLoopGuard || !hasExit2OrScript) {
      checks.push({
        id: '03',
        key: 'stop_hook_gate',
        severity: 'warn',
        penalty: 7,
        title: {
          zh: '已配置 Stop Hook，但缺少防死循环检查或明确测试门槛',
          en: 'Stop hook present, but missing loop guard or explicit test signal'
        },
        evidence: {
          zh: `检测到 ${stopHooks.length} 条 Stop Hook。${hasLoopGuard ? '' : '未见 `stop_hook_active` 熔断判断。'}${hasExit2OrScript ? '' : '命令中未见测试命令或 exit 2 阻塞逻辑。'}`,
          en: `Found ${stopHooks.length} Stop hook entry. ${hasLoopGuard ? '' : 'Missing `stop_hook_active` loop guard. '}${hasExit2OrScript ? '' : 'No test runner or exit 2 blocking script detected.'}`
        },
        why: {
          zh: '如果 Stop Hook 反复拦截且不检查 `stop_hook_active`，Claude Code 连续拦截 8 次后会强制绕过，浪费大量 token。',
          en: 'Without checking `stop_hook_active`, conflicting Stop hooks burn tokens until Claude Code force-overrides after 8 consecutive blocks.'
        },
        fix: {
          zh: '参考「2027 极简 6 件套」中的 `stop-verify.sh`，在脚本开头检查 `stop_hook_active: true` 直接 `exit 0`，测试失败时输出精简报错并 `exit 2`。',
          en: 'Use the `stop-verify.sh` template in the 2027 Starter Kit to exit 0 when `stop_hook_active` is true and exit 2 with concise test output on failure.'
        }
      });
    } else {
      checks.push({
        id: '03',
        key: 'stop_hook_gate',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: 'Stop Hook 确定性验证闸门配置完整',
          en: 'Deterministic Stop hook test gate configured cleanly'
        },
        evidence: {
          zh: '检测到 `hooks.Stop` 验证脚本并包含防死循环保护。',
          en: 'Verified `hooks.Stop` test gate with loop-guard script reference.'
        },
        why: {
          zh: '把质量门槛从自然语言提示词下沉到确定性脚本，这是减少返工率最高收益的改造。',
          en: 'Moving verification from prompt prose into deterministic hooks yields the highest reduction in broken completions.'
        },
        fix: {
          zh: '保持测试脚本在 10 秒内快速返回，避免拖慢每轮交互节奏。',
          en: 'Keep the Stop hook command fast (<10s) so iterative turns stay responsive.'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 04: autoMode & Permission Hygiene ($defaults, scope mixing, Bash(*))
    // -------------------------------------------------------------------------
    const autoMode = settings && settings.autoMode;
    const perms = settings && settings.permissions;
    const autoIssuesZh = [];
    const autoIssuesEn = [];
    let autoPenalty = 0;

    if (autoMode && typeof autoMode === 'object') {
      if (Array.isArray(autoMode.allow) && !autoMode.allow.includes('$defaults')) {
        autoIssuesZh.push('`autoMode.allow` 缺少 `"$defaults"`，会直接覆盖并清空官方内置允许规则');
        autoIssuesEn.push('`autoMode.allow` is missing `"$defaults"`, wiping built-in default allow rules');
        autoPenalty += 12;
      }
      if (Array.isArray(autoMode.soft_deny) && !autoMode.soft_deny.includes('$defaults')) {
        autoIssuesZh.push('`autoMode.soft_deny` 缺少 `"$defaults"`，会直接清空官方默认危险操作拦截清单');
        autoIssuesEn.push('`autoMode.soft_deny` is missing `"$defaults"`, wiping built-in safety deny defaults');
        autoPenalty += 14;
      }
      if (scope === 'project') {
        autoIssuesZh.push('当前按项目级 `.claude/settings.json` 检查，但 `autoMode` 只在全局 `~/.claude/settings.json` 生效，放项目级会被忽略');
        autoIssuesEn.push('`autoMode` is ignored in project `.claude/settings.json` — it must live in user-level `~/.claude/settings.json`');
        autoPenalty += 10;
      }
    }

    const allowList = perms && Array.isArray(perms.allow) ? perms.allow : [];
    const denyList = perms && Array.isArray(perms.deny) ? perms.deny : [];
    const hasWildcardBash = allowList.some((r) => /^Bash\(\*\)$|^Bash$/i.test(String(r).trim()));
    const hasEditDeny = denyList.some((r) => /^Edit\(/i.test(String(r).trim()));

    if (hasWildcardBash) {
      autoIssuesZh.push('`permissions.allow` 包含过于宽泛的 `Bash(*)`，等于给任意 Shell 命令开了绿灯');
      autoIssuesEn.push('`permissions.allow` contains overly broad `Bash(*)`, approving arbitrary shell commands');
      autoPenalty += 10;
    }
    if (settings && !hasEditDeny && scope !== 'user') {
      autoIssuesZh.push('未发现针对敏感目录（如 `.env*`、`secrets/**`、历史迁移）的 `Edit(...)` 硬拒绝规则');
      autoIssuesEn.push('No hard `Edit(...)` deny rules found for protected paths (e.g. `.env*`, `secrets/**`, migrations)');
      autoPenalty += 6;
    }

    if (autoIssuesZh.length > 0) {
      const isCrit = autoPenalty >= 14;
      checks.push({
        id: '04',
        key: 'automode_hygiene',
        severity: isCrit ? 'critical' : 'warn',
        penalty: Math.min(autoPenalty, 14),
        title: {
          zh: isCrit ? 'autoMode / 权限配置存在高危覆盖隐患' : '权限与受保护目录边界可进一步收紧',
          en: isCrit ? 'High-risk autoMode / permission override detected' : 'Permission boundaries can be tightened'
        },
        evidence: {
          zh: autoIssuesZh.join('；') + '。',
          en: autoIssuesEn.join('; ') + '.'
        },
        why: {
          zh: '在 `autoMode.soft_deny` 或 `allow` 里漏掉 `"$defaults"` 会静默抹除内置安全护栏；而 `autoMode` 放进项目级配置则根本不会生效。受保护目录必须配硬规则 `Edit(path/**)`。',
          en: 'Omitting `"$defaults"` inside `autoMode.allow` or `soft_deny` silently wipes built-in guardrails, and project-level `autoMode` is ignored. Sensitive folders need explicit `Edit(path/**)` deny rules.'
        },
        fix: {
          zh: '把 `autoMode` 放进 `~/.claude/settings.json` 并在数组首位保留 `"$defaults"`；在项目 `.claude/settings.json` 的 `permissions.deny` 里加上 `Edit(.env*)` 等硬拦截。',
          en: 'Keep `autoMode` in `~/.claude/settings.json` with `"$defaults"` first in both arrays; add hard `Edit(...)` deny rules in project `.claude/settings.json` and remove `Bash(*)`.'
        }
      });
    } else if (!settings) {
      checks.push({
        id: '04',
        key: 'automode_hygiene',
        severity: 'warn',
        penalty: 6,
        title: {
          zh: '未提供 settings.json，跳过权限边界体检',
          en: 'No settings.json provided — permission boundaries unchecked'
        },
        evidence: {
          zh: '粘贴 `~/.claude/settings.json` 或 `.claude/settings.json` 后可自动检查 `$defaults` 与受保护路径规则。',
          en: 'Paste `~/.claude/settings.json` or `.claude/settings.json` to verify `$defaults` and protected-path deny rules.'
        },
        why: {
          zh: '明确区分全局自动权限与项目硬拒绝目录，是避免误删生产配置的关键。',
          en: 'Separating user-level `autoMode` from project-level hard `Edit(...)` denies prevents accidental mutations.'
        },
        fix: {
          zh: '可直接采用「2027 极简 6 件套」里的两份 settings.json 模板。',
          en: 'Adopt the user and project settings.json templates from the 2027 Starter Kit.'
        }
      });
    } else {
      checks.push({
        id: '04',
        key: 'automode_hygiene',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: 'autoMode 与受保护目录权限边界清晰',
          en: 'autoMode defaults and protected-path boundaries look healthy'
        },
        evidence: {
          zh: '已保留 `"$defaults"`，未见通配 `Bash(*)` 滥用，且配置了受保护路径拒绝规则。',
          en: 'Built-in `"$defaults"` preserved, no reckless `Bash(*)`, and hard `Edit(...)` deny rules present.'
        },
        why: {
          zh: '既保留了高效自动执行体验，又用确定性规则锁死了高危文件与危险命令。',
          en: 'Balances fast autonomous execution with deterministic protection over sensitive files and destructive commands.'
        },
        fix: {
          zh: '如果是云端 Claude Code 会话，记得在 CLAUDE.md 里用一句话同步声明不可编辑的敏感目录。',
          en: 'For cloud sessions, also mirror protected folders as a plain sentence in CLAUDE.md.'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 05: Opus 5.6 Rule Paranoia, Contradictions & Stale Model Workarounds
    // -------------------------------------------------------------------------
    const prohibitionMatches = claudeMd.match(/\b(NEVER|MUST NOT|DO NOT|ABSOLUTELY FORBIDDEN|STRICTLY PROHIBITED|ALWAYS)\b|绝对禁止|严禁|绝对不要|千万不要|务必始终/g) || [];
    const staleModelMatches = claudeMd.match(/claude[- ]?(3(\.5|\.7)?|opus[- ]?4(\.1)?|sonnet[- ]?4)|opus 4/gi) || [];
    const mcpBloatMatch = claudeMd.match(/\b(\d{2,})\s*MCP\b|MCP server/i);
    const hasTestConflict = /skip.*test/i.test(claudeMd) && /always\s+run.*test/i.test(claudeMd);

    const paranoiaIssuesZh = [];
    const paranoiaIssuesEn = [];
    let paranoiaPenalty = 0;

    if (prohibitionMatches.length >= 12) {
      paranoiaIssuesZh.push(`检测到 ${prohibitionMatches.length} 处强硬禁令/全大写绝对词（如 NEVER / MUST NOT / 绝对禁止）`);
      paranoiaIssuesEn.push(`Detected ${prohibitionMatches.length} rigid prohibition / all-caps directives (NEVER / MUST NOT / ALWAYS)`);
      paranoiaPenalty += 14;
    } else if (prohibitionMatches.length >= 6) {
      paranoiaIssuesZh.push(`检测到 ${prohibitionMatches.length} 处偏多强硬禁令词`);
      paranoiaIssuesEn.push(`Detected ${prohibitionMatches.length} rigid prohibition directives`);
      paranoiaPenalty += 6;
    }

    if (staleModelMatches.length > 0) {
      const uniq = Array.from(new Set(staleModelMatches.map((m) => m.trim()))).slice(0, 4).join(', ');
      paranoiaIssuesZh.push(`残留旧代模型补丁（${uniq}）`);
      paranoiaIssuesEn.push(`Contains stale legacy model workarounds (${uniq})`);
      paranoiaPenalty += 8;
    }

    if (hasTestConflict) {
      paranoiaIssuesZh.push('存在自相矛盾规则（同时包含「跳过测试」与「每次修改必须全量跑测试」）');
      paranoiaIssuesEn.push('Contradictory testing rules detected (both "skip tests" and "always run entire test suite")');
      paranoiaPenalty += 8;
    }

    if (mcpBloatMatch) {
      paranoiaIssuesZh.push('检测到大量常驻 MCP 工具描述，容易膨胀工具上下文并破坏前缀缓存');
      paranoiaIssuesEn.push('Detected heavy always-on MCP server configuration, bloating tool schemas and hurting prompt cache reuse');
      paranoiaPenalty += 6;
    }

    if (paranoiaIssuesZh.length > 0) {
      const isCrit = paranoiaPenalty >= 14;
      checks.push({
        id: '05',
        key: 'opus_rule_paranoia',
        severity: isCrit ? 'critical' : 'warn',
        penalty: Math.min(paranoiaPenalty, 12),
        title: {
          zh: isCrit ? '高风险触发 Opus 5.6「规则偏执」与旧规则内耗' : '存在过时模型补丁或偏多硬性禁令',
          en: isCrit ? 'High risk of Opus 5.6 rule paranoia & wasted reasoning' : 'Stale model workarounds or excessive prohibitions detected'
        },
        evidence: {
          zh: paranoiaIssuesZh.join('；') + '。',
          en: paranoiaIssuesEn.join('; ') + '.'
        },
        why: {
          zh: 'Sholto Douglas 披露 Opus 5.6 性格「带刺」，对堆积的硬禁令极其敏感，Anthropic 内部 10 月曾有近 1/4 token 消耗在过度合规检查上；旧代模型留下的补丁往往适得其反。',
          en: 'Sholto Douglas noted Opus 5.6 is "spiky" and hyper-sensitive to stacked rules (Anthropic saw ~1/4 of internal tokens spent on rule-compliance overhead in Oct). Legacy workarounds actively degrade frontier models.'
        },
        fix: {
          zh: '立刻删掉 Claude 3.5 / Opus 4 时代的补丁，将全大写恐吓式禁令改为客观工程边界，删除矛盾条目并执行 `/doctor prompt-audit`。',
          en: 'Delete Claude 3.5 / Opus 4 workarounds, replace shouting prohibitions with calm factual boundaries, remove contradictions, and run `/doctor prompt-audit`.'
        }
      });
    } else {
      checks.push({
        id: '05',
        key: 'opus_rule_paranoia',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: '指令语气克制，未发现旧代模型残留补丁',
          en: 'Clean rule hygiene — no stale model workarounds or paranoia triggers'
        },
        evidence: {
          zh: `强硬绝对词仅 ${prohibitionMatches.length} 处，未检测到旧代模型补丁或测试规则自相矛盾。`,
          en: `Only ${prohibitionMatches.length} emphatic directives, zero legacy model patches, and no rule contradictions.`
        },
        why: {
          zh: '新一代前沿模型在极简、无内耗的脚手架里表现显著更稳（Microsoft Freehand 与社区实测一致印证）。',
          en: 'Frontier models perform significantly better in clean, low-friction harnesses without contradictory prose.'
        },
        fix: {
          zh: '保持定期清理习惯，每引入一条新规则前先问：能否改成 lint 或测试而不是写进 Prompt。',
          en: 'Before adding any new prose rule, ask whether a lint rule or test can enforce it deterministically instead.'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 06: Batch Data Integrity & End-of-2026 Security Hygiene
    // -------------------------------------------------------------------------
    const mentionsBatchOrMigration = /\b(bulk|batch|migration|backfill|dataset|drop\s+column)\b|批量|迁移|清洗/i.test(claudeMd);
    const hasIntegrityGuard = /\b(row[- ]?count|checksum|hash|verify.*before.*after|revert-to-red)\b|行数|校验和|前后对比/i.test(claudeMd);
    const hasVerifyContract = /\b(verify|typecheck|pnpm test|npm test|pytest|vitest|cargo test)\b|验证/i.test(claudeMd);

    const secIssuesZh = [];
    const secIssuesEn = [];
    let secPenalty = 0;

    if (mentionsBatchOrMigration && !hasIntegrityGuard) {
      secIssuesZh.push('提及批量数据/迁移操作，但未要求执行前后的行数与校验和比对');
      secIssuesEn.push('Mentions batch/migration mutations without requiring pre/post row-count or checksum verification');
      secPenalty += 10;
    }
    if (lines > 0 && !hasVerifyContract) {
      secIssuesZh.push('CLAUDE.md 中缺少明确的验证契约（如 build/test 命令或 verify skill 引用）');
      secIssuesEn.push('CLAUDE.md lacks an explicit verification contract (test/build commands or verify skill reference)');
      secPenalty += 8;
    }

    if (secIssuesZh.length > 0) {
      checks.push({
        id: '06',
        key: 'verification_security',
        severity: secPenalty >= 10 ? 'critical' : 'warn',
        penalty: Math.min(secPenalty, 8),
        title: {
          zh: '缺少数据完整性校验与收尾验证契约',
          en: 'Missing batch data integrity check or verification contract'
        },
        evidence: {
          zh: secIssuesZh.join('；') + '。',
          en: secIssuesEn.join('; ') + '.'
        },
        why: {
          zh: 'Proteo-R2 与 METR 报告均警示 Opus 5.6 在批量数据任务中可能静默改写或删减样本；同时 2026 年底需留意桌面端更新（清理 Umber Finch 遗留代码）以及企业仓库的 Opus 5.6 ZDR 政策变化。',
          en: 'Proteo-R2 & METR documented silent data alteration/deletion risks in batch runs. Also keep Claude Desktop updated (Umber Finch cleanup) and verify ZDR policy requirements for regulated repos.'
        },
        fix: {
          zh: '在 CLAUDE.md 加入批量任务前后行数/checksum 核验规则，并把完整验证流程沉淀到 `.claude/skills/verify-app/SKILL.md`。',
          en: 'Require pre/post row-count and checksum checks for batch mutations in CLAUDE.md, and link `.claude/skills/verify-app/SKILL.md`.'
        }
      });
    } else {
      checks.push({
        id: '06',
        key: 'verification_security',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: '验证契约与批量数据安全护栏已就位',
          en: 'Verification contract and batch data safety guardrails present'
        },
        evidence: {
          zh: '检测到明确验证命令与数据完整性要求。附带提醒：请保持 Claude Desktop 为最新版本，企业敏感仓库留意 ZDR 开关。',
          en: 'Explicit verification commands and data safety checks detected. Reminder: keep Claude Desktop updated and review ZDR status for regulated repos.'
        },
        why: {
          zh: '把「验证」设为默认动作，而不是交付后的补救动作，才能真正用好高自主度 Agent。',
          en: 'Making verification a default gate—rather than an afterthought—is what unlocks autonomous coding safely.'
        },
        fix: {
          zh: '结合 2027 极简 6 件套里的「4 条核心 Prompt」（任务前访谈、双子代理证伪、提交前风险盘点、反过拟合护栏）闭环使用。',
          en: 'Pair with the 4 Core Prompts in the 2027 Starter Kit (Pre-Task Interview, Dual-Agent Falsification, Pre-Diff Audit, Anti-Overfitting CI Guardrail).'
        }
      });
    }

    // -------------------------------------------------------------------------
    // CHECK 07: Opus 5.5 -> 5.6 Effort Level Silent Reset (effortLevel)
    // -------------------------------------------------------------------------
    const rawEffort = settings && (
      settings.effortLevel ||
      settings.effort ||
      (settings.env && settings.env.CLAUDE_CODE_EFFORT_LEVEL)
    );
    const effortVal = rawEffort ? String(rawEffort).trim().toLowerCase() : '';
    const isHighEffort = effortVal === 'high' || effortVal === 'max' || effortVal === 'xhigh';

    if (scope === 'project' && !effortVal) {
      checks.push({
        id: '07',
        key: 'effort_level_reset',
        severity: 'warn',
        penalty: 5,
        title: {
          zh: '项目级配置未指定 effortLevel，请核对全局推理深度',
          en: 'Project scope selected: verify effortLevel in user global settings'
        },
        evidence: {
          zh: '从 Opus 5.5 升级到 5.6 后，历史保存的 effort 等级不会自动继承，默认会静默掉回 `medium`。',
          en: 'Upgrading from Opus 5.5 to 5.6 does not carry over saved effort levels — sessions silently default back to `medium`.'
        },
        why: {
          zh: '复杂架构与深层排障任务如果跑在默认 `medium` 上，体感上会像「模型变笨」，其实是推理预算被静默腰斩。',
          en: 'Hard debugging and architecture tasks running at default `medium` feel like a model regression when it is really a silent reasoning-budget drop.'
        },
        fix: {
          zh: '在 `~/.claude/settings.json` 显式写入 `"effortLevel": "high"`（或设置 `CLAUDE_CODE_EFFORT_LEVEL=high`），按需再对轻量任务下调。',
          en: 'Explicitly set `"effortLevel": "high"` in `~/.claude/settings.json` (or `CLAUDE_CODE_EFFORT_LEVEL=high`), and dial down only for trivial edits.'
        }
      });
    } else if (!settings || !effortVal) {
      checks.push({
        id: '07',
        key: 'effort_level_reset',
        severity: 'warn',
        penalty: 8,
        title: {
          zh: '未显式锁定 effortLevel，升级 Opus 5.6 后易静默掉回 medium',
          en: 'No explicit effortLevel set — Opus 5.6 silently defaults to medium'
        },
        evidence: {
          zh: '未检测到 `effortLevel` 或 `env.CLAUDE_CODE_EFFORT_LEVEL`。Opus 5.5 保存的推理档位不会继承到 5.6。',
          en: 'Missing `effortLevel` and `env.CLAUDE_CODE_EFFORT_LEVEL`. Saved Opus 5.5 effort preferences do not carry over to 5.6.'
        },
        why: {
          zh: '不少开发者反馈升级 5.6 后复杂任务表现不如预期，根因往往是 effort 档位被静默重置到了 `medium` 而非 `high`。',
          en: 'Many "5.6 feels weaker on hard tasks" reports stem from effort silently resetting to `medium` on upgrade instead of staying on `high`.'
        },
        fix: {
          zh: '在 `~/.claude/settings.json` 顶层显式加入 `"effortLevel": "high"`（已在「一键修复输出」中自动补齐），复杂任务也可临时调到 `max`。',
          en: 'Add `"effortLevel": "high"` at the top level of `~/.claude/settings.json` (auto-added in the Auto-Fix tab), or bump to `max` for deep refactors.'
        }
      });
    } else if (!isHighEffort) {
      checks.push({
        id: '07',
        key: 'effort_level_reset',
        severity: 'warn',
        penalty: 6,
        title: {
          zh: `当前 effortLevel 为 "${effortVal}"，复杂工程任务可能推理不足`,
          en: `effortLevel is set to "${effortVal}" — may under-reason on hard tasks`
        },
        evidence: {
          zh: `检测到显式配置 \`effortLevel: "${effortVal}"\`。日常小改动够用，但大重构或疑难排查建议切到 \`high\`。`,
          en: `Detected explicit \`effortLevel: "${effortVal}"\`. Fine for quick edits, but deep debugging and multi-file refactors benefit from \`high\`.`
        },
        why: {
          zh: '低/中推理档位虽然省时，但在跨文件依赖与边界条件推演上容易漏掉关键回归。',
          en: 'Low/medium effort saves latency on simple tasks, but often misses subtle cross-file regressions on complex work.'
        },
        fix: {
          zh: '将全局默认值设为 `"effortLevel": "high"`，需要快速问答时再在会话内临时下调。',
          en: 'Set `"effortLevel": "high"` as your global default and dial down per-session when doing quick lookups.'
        }
      });
    } else {
      checks.push({
        id: '07',
        key: 'effort_level_reset',
        severity: 'pass',
        penalty: 0,
        title: {
          zh: `已显式锁定高推理档位（effortLevel: "${effortVal}"）`,
          en: `Explicit high reasoning depth locked (effortLevel: "${effortVal}")`
        },
        evidence: {
          zh: `检测到 \`effortLevel: "${effortVal}"\`，避免升级 Opus 5.6 后被静默重置到 \`medium\`。`,
          en: `Verified \`effortLevel: "${effortVal}"\`, preventing silent fallback to \`medium\` after the 5.5 -> 5.6 upgrade.`
        },
        why: {
          zh: '显式声明推理档位能确保复杂工程任务稳定发挥前沿模型上限。',
          en: 'Explicit effort config guarantees consistent deep reasoning across model version upgrades.'
        },
        fix: {
          zh: '保持现状；简单改文案或格式化时可按需临时降档提速。',
          en: 'Keep as default; temporarily lower effort only for trivial mechanical edits.'
        }
      });
    }

    const totalPenalty = checks.reduce((acc, c) => acc + c.penalty, 0);
    const score = Math.max(0, Math.min(100, 100 - totalPenalty));

    const counts = {
      critical: checks.filter((c) => c.severity === 'critical').length,
      warn: checks.filter((c) => c.severity === 'warn').length,
      pass: checks.filter((c) => c.severity === 'pass').length
    };

    let grade;
    if (score >= 88 && counts.critical === 0) {
      grade = { key: 'healthy', zh: '生产就绪 · 极简健康', en: 'Production Ready · Lean' };
    } else if (score >= 60) {
      grade = { key: 'caution', zh: '需要瘦身 · 存在隐患', en: 'Needs Pruning · Caution' };
    } else {
      grade = { key: 'critical', zh: '高危配置 · 建议立即重构', en: 'High Risk · Refactor Now' };
    }

    const autoFix = generateAutoFix(claudeMd, settings, lines);

    return {
      score,
      grade,
      counts,
      metrics: {
        lines,
        tokens,
        prohibitionCount: prohibitionMatches.length,
        staleModelCount: staleModelMatches.length,
        jsonValid: jsonState.ok
      },
      checks,
      autoFix
    };
  }

  function generateAutoFix(claudeMd, settings, lines) {
    // 1. Cleaned ~/.claude/settings.json (user-level)
    const userFixed = {};
    if (settings && typeof settings === 'object') {
      Object.keys(settings).forEach((k) => {
        if (k !== 'hooks' && k !== 'permissions') {
          userFixed[k] = JSON.parse(JSON.stringify(settings[k]));
        }
      });
    }
    userFixed.switchModelsOnFlag = false;
    const existingEffort = userFixed.effortLevel ? String(userFixed.effortLevel).trim().toLowerCase() : '';
    if (!['high', 'max', 'xhigh'].includes(existingEffort)) {
      userFixed.effortLevel = 'high';
    }

    if (userFixed.autoMode && typeof userFixed.autoMode === 'object') {
      const allow = Array.isArray(userFixed.autoMode.allow) ? userFixed.autoMode.allow.slice() : [];
      const softDeny = Array.isArray(userFixed.autoMode.soft_deny) ? userFixed.autoMode.soft_deny.slice() : [];
      if (!allow.includes('$defaults')) allow.unshift('$defaults');
      if (!softDeny.includes('$defaults')) softDeny.unshift('$defaults');
      userFixed.autoMode = {
        ...userFixed.autoMode,
        allow,
        soft_deny: softDeny
      };
    } else {
      userFixed.autoMode = {
        allow: ['$defaults', 'Read', 'Glob', 'Grep', 'Bash(pnpm test*)'],
        soft_deny: ['$defaults', 'Bash(rm -rf*)', 'Bash(git push --force*)']
      };
    }

    // 2. Cleaned .claude/settings.json (project-level)
    const existingPerms = settings && settings.permissions && typeof settings.permissions === 'object'
      ? JSON.parse(JSON.stringify(settings.permissions))
      : {};
    if (Array.isArray(existingPerms.allow)) {
      existingPerms.allow = existingPerms.allow.filter((r) => !/^Bash\(\*\)$|^Bash$/i.test(String(r).trim()));
      if (existingPerms.allow.length === 0) delete existingPerms.allow;
    }
    const denySet = new Set(Array.isArray(existingPerms.deny) ? existingPerms.deny : []);
    ['Edit(.env*)', 'Edit(secrets/**)', 'Edit(db/migrations/**)'].forEach((rule) => denySet.add(rule));
    existingPerms.deny = Array.from(denySet);

    const projectFixed = {
      permissions: existingPerms,
      hooks: {
        ...(settings && settings.hooks && typeof settings.hooks === 'object' ? JSON.parse(JSON.stringify(settings.hooks)) : {}),
        Stop: (settings && settings.hooks && Array.isArray(settings.hooks.Stop) && /stop_hook_active|stop-verify\.sh/i.test(JSON.stringify(settings.hooks.Stop)))
          ? settings.hooks.Stop
          : [
              {
                hooks: [
                  {
                    type: 'command',
                    command: 'bash .claude/hooks/stop-verify.sh'
                  }
                ]
              }
            ]
      }
    };

    // 3. Pruned CLAUDE.md recommendation
    let cleanedClaudeMd = STARTER_FILES.claudeMd;
    if (lines > 0 && lines <= 140 && !/claude[- ]?(3(\.5|\.7)?|opus[- ]?4)/i.test(claudeMd)) {
      // Keep user's lean CLAUDE.md and only append missing verification / data integrity lines
      let patched = claudeMd.trimEnd();
      if (!/row[- ]?count|checksum|行数|校验和/i.test(patched)) {
        patched += '\n\n## Data Integrity\n- For batch data or schema operations, verify row counts and checksums before and after mutation; stop on mismatch.\n';
      }
      if (!/\.claude\/skills|SKILL\.md/i.test(patched)) {
        patched += '\n## Skills\n- Load full E2E verification flow from `.claude/skills/verify-app/SKILL.md` on demand.\n';
      }
      cleanedClaudeMd = patched + '\n';
    }

    return {
      userSettingsJson: JSON.stringify(userFixed, null, 2) + '\n',
      projectSettingsJson: JSON.stringify(projectFixed, null, 2) + '\n',
      claudeMd: cleanedClaudeMd
    };
  }

  function generateInstallScript() {
    return `#!/usr/bin/env bash
set -euo pipefail

# Claude Code 2027 Minimal 6-Piece Starter Kit Installer
# Generated locally by claude-doctor (@GenggengAGI)

mkdir -p .claude/hooks .claude/skills/verify-app prompts

cat <<'EOF' > CLAUDE.md
${STARTER_FILES.claudeMd.trimEnd()}
EOF

cat <<'EOF' > .claude/settings.json
${STARTER_FILES.projectSettings.trimEnd()}
EOF

cat <<'EOF' > .claude/hooks/stop-verify.sh
${STARTER_FILES.stopHookScript.trimEnd()}
EOF
chmod +x .claude/hooks/stop-verify.sh

cat <<'EOF' > .claude/skills/verify-app/SKILL.md
${STARTER_FILES.verifySkill.trimEnd()}
EOF

cat <<'EOF' > prompts/core-4-prompts.md
${STARTER_FILES.corePrompts.trimEnd()}
EOF

echo "Project starter kit written to ./CLAUDE.md, ./.claude/, and ./prompts/."
echo "Next step: merge switchModelsOnFlag=false and autoMode ($defaults) into ~/.claude/settings.json."
`;
  }

  return {
    STARTER_FILES,
    SAMPLE_PRESETS,
    countLines,
    estimateTokens,
    parseJsonSafe,
    auditConfig,
    generateInstallScript
  };
}));
