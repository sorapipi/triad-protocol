---
name: triad-blind-review
description: Tiered independent and strict context-isolated blind review protocol for multi-agent engineering (typically Claude Code reviewing Codex, or vice versa). Use when verifying an implementer's diff, running live read-only reproduction tests, auditing research/numerical/systems code for edge cases, or executing a strict blind review without reading prior conversation history.
license: MIT
compatibility: Works with Claude Code (.claude/skills/), Codex (.agents/skills/ and .codex/skills/), and Antigravity (.agents/skills/).
metadata:
  author: sorapipi
  version: "1.2.0"
---

# Triad Blind Review — Independent & Context-Isolated Verification

This skill enforces Stage 4 of the Triad Protocol: **the agent that wrote the code MUST NEVER finalize verification of that code.**

Review is strictly **read-only** with respect to source code and `.triad/` state files. The Reviewer writes ONLY one new append-only review report into `<reports_dir>`.

---

## 1. Review Tiers & Isolation Rules

| Tier | When to Use | Allowed Inputs | Strictly Forbidden Inputs |
| :--- | :--- | :--- | :--- |
| **Tier 1: Standard Independent Review** | Docs, small refactors, test additions, routine bug fixes | `HANDOFF.md`, `WORKFLOW_SPEC.md`, live `git diff`, source files, cited implementer report path | Scanning `<reports_dir>` arbitrarily; editing source files; approving own edits |
| **Tier 2: Strict Blind Review** | Algorithms, numerical solvers, concurrency, security/auth, schema/state changes | **ONLY** the objective problem statement/spec, live `git diff`, target source files, and canonical verification commands | **ALL prior chat history, implementer reasoning, implementer report prose, and Orchestrator commentary.** Start in a fresh, context-isolated session. |

### Blindness Integrity Check & Platform Auto-Injection Pre-Check
Before starting a **Tier 2 Strict Blind Review**, verify:
1. You did NOT implement the changes under review.
2. You have NOT read the implementer's narrative report or prior thread transcript.
3. **Platform Auto-Injection Pre-Check**: Many agent platforms automatically inject Git context into fresh sessions. Before starting, verify that the target repository's **last 5 Git commit subjects** (`git log -n 5 --format=%s`), **current branch name**, and **working-tree changed paths** do NOT spoil candidate answers or reveal implementer reasoning. If zero-injection cannot be guaranteed inside the repository, run the blind review inside an **isolated directory outside the Git repository** containing only the clean target files and diff snapshot.
4. If prior reasoning was accidentally pasted or injected into your prompt, declare `BLIND_ISOLATION_COMPROMISED` at the top of your report and ask the Human whether to downgrade to Tier 1 or re-run in a clean isolated directory.

---

## 2. Mandatory Verification Workflow (Read-Only + Live Execution)

Never approve a change by reading diff text alone. Follow these steps:

1. **Inspect Live Git State**:
   - Run `git status --short` and `git diff` (or `git diff <base>..<head>`).
   - Confirm modified files strictly match the authorized scope; flag any stray edits or untracked artifacts.
2. **Run Live Verification Commands**:
   - Execute the project's test suite, linter, or numerical checks yourself.
   - Record exact commands, exit codes, and key outputs under `FACT (Measured)`.
3. **Adversarial Edge-Case Audit**:
   - Work through [references/adversarial-checklist.md](references/adversarial-checklist.md): boundary conditions, invalid inputs (`0`, negative, `NaN`, empty collections), invariant violations, silent fallbacks, and rollback safety.
4. **Emit Verdict & Write Append-Only Review Report**:
   - Write a new report to `<reports_dir>/YYYY-MM-DD_<seq>_<reviewer>_<slug>.md` using [references/blind-review-template.md](references/blind-review-template.md).
   - Choose one unambiguous verdict:
     - `APPROVED` — All measured checks pass and no blocking or major defects remain.
     - `ACCEPTED_WITH_FOLLOW_UP` — Core implementation is sound, with only a deterministic micro-patch required. Reviewer provides the exact micro-patch specification plus expected **byte count** and **SHA-256** digest for each patched file. If the Implementer applies the micro-patch matching the exact byte count & SHA-256 and all live verification tests pass, a second Stage 4 review may be skipped to proceed directly to Stage 5 Human Arbitration & controlled commit.
     - `CHANGES_REQUESTED` — Concrete defects or missing edge-case guards found (cite exact file, line/symbol, reproduction, and minimal fix direction—do NOT edit the code yourself).
     - `BLOCKED` — Environment cannot run live verification, or scope/spec is contradictory.

---

## 3. Epistemic & Structural Rules for Review Reports

- **No Self-Edit**: Even if a fix is one line, do NOT edit source code during review. Hand findings back for Stage 5 Human Arbitration.
- **No Unmeasured Praise**: Never write "looks good" without citing the exact commands and files inspected.
- **Strict Tri-State Separation**: Keep `FACT (Measured)`, `PARAPHRASE (Reported)`, and `UNKNOWN` clearly separated.
- **Blind Report Health Rule**: Strict Blind Review reports MUST include a `## Blind Isolation Declaration` and MUST **omit** `## Session Health` (blind reviews are single-shot stateless verifications).
- **No Post-Report Follow-Up Modal**: After writing the review report to `<reports_dir>` and outputting the concise verdict summary in chat (plus `Session Health` ONLY for non-blind Tier 1 reviews), the Reviewer **MUST end the turn immediately**. Unless genuinely `BLOCKED` mid-task by a permission conflict or missing specification, **NEVER** invoke interactive question/modal tools (e.g., `AskUserQuestion`) after report completion to ask whether to draft next-hop handoffs—next-hop routing is exclusively handled by the Orchestrator.
- **Blind Isolation with `triad-relay` Routing Cards**: When a Tier 2 Strict Blind Review is dispatched with a `triad-relay` routing header (`项目 / 任务 / 发往 / 预期报告匹配模式 / 回传目标 / 回传模式 / ---`), the header and prompt body MUST remain free of implementer narrative report paths or answer spoilers.
