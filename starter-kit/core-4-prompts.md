# 4 High-Leverage Engineering Prompts (2027 Edition)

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
