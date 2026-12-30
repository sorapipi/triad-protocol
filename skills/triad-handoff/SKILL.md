---
name: triad-handoff
description: Standardized cross-agent handoff packets, out-of-repo append-only report box (<reports_dir>) management, and Session Health threshold monitoring for Antigravity, Codex, and Claude Code. Use when creating a task handoff, writing an implementation or planning report, reading a cited report path, or executing a fresh-thread session transition via ACTIVE_THREADS.md.
license: MIT
compatibility: Works with Antigravity (.agents/skills/), Codex (.agents/skills/ and .codex/skills/), and Claude Code (.claude/skills/).
metadata:
  author: sorapipi
  version: "1.2.0"
---

# Triad Handoff — Contracts, Append-Only Reports & Session Health

This skill governs how context moves cleanly between Antigravity, Codex, Claude Code, and fresh chat threads—without relying on chat memory or polluting the Git repository with ephemeral agent chatter.

---

## 1. Task Handoff Packet (`HANDOFF.md`)

Before the Implementer touches any file, the Orchestrator drafts `<workspace>/.triad/HANDOFF.md` and obtains **Human Authorization**. Every handoff packet MUST specify:

1. **Task ID & Role Assignment**: Explicit Implementer, Independent Reviewer, and Review Tier (`Tier 1: Standard` or `Tier 2: Strict Blind`).
2. **Authorized Paths**: Exact files/directories the Implementer is allowed to write (enforcing `<project>` isolation).
3. **Out-of-Scope Boundaries**: Files and concerns that MUST NOT be touched.
4. **Acceptance & Verification Commands**: Exact runnable commands that define completion.
5. **Explicit Input Report Paths**: Exact paths inside `<reports_dir>` if prior context is needed (omit implementer reasoning paths if generating a Blind Review brief).

Load [references/handoff-template.md](references/handoff-template.md) when drafting a new handoff.

---

## 2. Out-of-Repo Append-Only Report Box (`<reports_dir>`)

All substantial outputs (implementation reports, review findings, reconciliation summaries) are written to `<reports_dir>` **outside the Git repository**:

- **Append-Only Rule**: Never overwrite, edit in place, or delete a previously written report. If a correction is needed, write a new sequential report referencing the earlier filename.
- **Deterministic Naming**:
  ```text
  YYYY-MM-DD_<seq>_<agent>_<slug>.md
  Example: 2026-01-15_01_codex_cfl-guard-impl.md
  ```
- **Explicit-Path Read Only**: NEVER run directory listings, glob searches, or recursive scans across `<reports_dir>` by default. Read ONLY the exact file paths explicitly named in `HANDOFF.md`, `LEDGER.md`, or the user's current prompt.
- **Line-1 `Session:` Hard Binding (Non-Blind Reports)**: Every non-blind report MUST begin on **line 1** with `Session: <thread-name>` (matching its entry in `ACTIVE_THREADS.md`) so the Orchestrator can verify thread identity and detect cross-stream pollution before dispatching the next turn.
- **3-Column Attribution & Authorization Audit Table**: Place the standard attribution table at the top of every non-blind report distinguishing (1) AI execution & review role/session, (2) local Git commit account (operator identity only, never inferring execution agent or contribution), and (3) human authorization basis (separating write authorization from commit authorization).
- **Objective Body + Epistemic Tags**: Every report MUST separate `FACT (Measured)`, `PARAPHRASE (Reported)`, and `UNKNOWN`, and verify Git state with live commands (`git status --short`, `git diff --stat`).

Load [references/report-template.md](references/report-template.md) before writing any implementation or coordination report.

---

## 3. Anti-Fragmentation: `Session Health` & Fresh-Thread Transition

Long-running sessions degrade silently. To prevent context rot and conflicting parallel threads:

1. **Mandatory Footer (Non-Blind Reports Only)**: Every non-blind report MUST end with a `## Session Health` block containing:
   - `Context Load`: `LOW` | `MEDIUM` | `HIGH`
   - `Scope Drift Risk`: `LOW` | `MEDIUM` | `HIGH`
   - `Open Loops`: Count + one-line summary
   - `Status`: `GREEN` (continue) | `YELLOW` (wrap current task, hand off next) | `RED` (stop immediately, request fresh thread)
2. **Blind Review Exception**: Strict Blind Review reports MUST NOT include `Session Health` (blind reviews are single-shot and stateless by design).
3. **Unified Handoff via `ACTIVE_THREADS.md`**:
   - When any thread reports `YELLOW` (at task boundary) or `RED`, the **Orchestrator** reconciles `<workspace>/.triad/ACTIVE_THREADS.md`:
     - Re-reads `ACTIVE_THREADS.md` before writing (Anti-Overwrite).
     - Marks the retiring thread `CLOSED` with its final report path in `<reports_dir>`.
     - Registers the fresh thread slot with a minimal bootstrap bundle: `LEDGER.md` + `WORKFLOW_SPEC.md` + active `HANDOFF.md` + explicit cited report paths.

Load [references/session-health-rubric.md](references/session-health-rubric.md) for exact thresholds and retirement steps.

---

## 4. Turn-Closing Discipline & Native `triad-relay` Routing Card

### No Post-Report Follow-Up Modal
Once an Implementer or Reviewer writes its append-only report to `<reports_dir>` and prints the concise conclusion (plus `Session Health` for non-blind reports) in chat, it **MUST end the turn immediately**:
- Unless genuinely `BLOCKED` mid-task by a permission conflict or missing specification, **NEVER** invoke interactive question/modal tools (e.g., `AskUserQuestion`) after report completion to ask whether to draft next-hop prompts or follow-up handoffs.
- Next-hop routing and follow-up handoff drafting belong exclusively to the **Orchestrator**.

### Native `triad-relay` Routing Card
When the Orchestrator generates a cross-agent dispatch prompt, wrap the prompt body by default with the `triad-relay` routing header so a local `triad-relay` board can create task cards in one click and auto-match/notify when the report lands:

```text
项目: <project-id>
任务: <concise task title>
发往: <Codex | Claude Code> (<Exact Target Thread Title>)
预期报告匹配模式: <report-basename-glob.md>
回传目标: Antigravity / <Exact Current Thread Title>
回传模式: 自动摘录
---
<dispatch prompt body>
```
