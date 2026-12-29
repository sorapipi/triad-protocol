---
name: triad-protocol
description: File-first separation-of-powers collaboration protocol for running Antigravity (Orchestrator), Codex (Primary Implementer), and Claude Code (Independent Reviewer) on research and engineering repositories. Use when setting up multi-agent governance, planning tasks across agents, updating a shared state ledger, enforcing anti-overwrite/anti-hallucination/anti-fragmentation gates, or coordinating a 6-stage closed-loop handoff.
license: MIT
compatibility: Works with Antigravity (.agents/skills/), Codex (.agents/skills/ and .codex/skills/), and Claude Code (.claude/skills/). Zero external CLI coupling; requires only filesystem and Git access.
metadata:
  author: sorapipi
  version: "1.2.0"
---

# Triad Protocol — File-First Separation of Powers for Multi-Agent Engineering

This skill defines the shared constitution for coordinating three specialized AI agents—**Antigravity**, **Codex**, and **Claude Code**—on the same `<workspace>` without silent overwrites, self-approval bias, fabricated test results, or fragmented long sessions.

Everything is **file-first** and **CLI-agnostic**: agents communicate through versioned handoff files inside `<workspace>` and immutable append-only reports stored outside the repository in `<reports_dir>`.

---

## 1. Separation of Powers (Core Role Boundaries)

Every task MUST enforce strict separation between **Planning/Routing**, **Implementation**, and **Final Verification**:

| Role | Default Agent | Core Responsibilities | Hard Prohibitions |
| :--- | :--- | :--- | :--- |
| **Orchestrator** | **Antigravity** | Read-only planning, task routing, report review, ledger curation, and fresh-thread handoff. | **Read-only by default.** MUST NOT modify state or code files without explicit per-turn human authorization. **NEVER self-review its own edits.** |
| **Primary Implementer** | **Codex** | Maintain `<workspace>` files, write authorized code/docs, run local checks, execute controlled Git commits. | **NEVER auto-commit or auto-push.** **NEVER self-approve or finalize verification** of its own implementation. |
| **Independent Reviewer** | **Claude Code** | Read-only diff inspection, live verification (re-running tests/commands directly), adversarial/blind review. | **The implementing agent MUST NOT act as final verifier.** In Blind Review mode, **NEVER read prior chat history or implementer reasoning.** |

> **Role Swapping**: Codex and Claude Code may swap Implementer / Reviewer roles on a per-task basis (recorded explicitly in `HANDOFF.md`). Once assigned, the implementer of a task is permanently disqualified from finalizing verification of that same task.

For the full permission matrix and edge-case rules, read [references/role-boundaries.md](references/role-boundaries.md).

---

## 2. Shared Cross-Agent Artifacts

Keep governance files minimal, deterministic, and human-readable:

1. **`<workspace>/.triad/WORKFLOW_SPEC.md`** — Project-specific build/test commands, directory ownership, and `<reports_dir>` path. Template: [references/workflow-spec-template.md](references/workflow-spec-template.md).
2. **`<workspace>/.triad/LEDGER.md`** — Single source of truth for milestone progress, active action queue, and human arbitration decisions. Template: [references/ledger-template.md](references/ledger-template.md).
3. **`<workspace>/.triad/ACTIVE_THREADS.md`** — Registry of live agent sessions, their assigned `<project>` scopes, and handoff status.
4. **`<workspace>/.triad/HANDOFF.md`** — Scoped single-task contract specifying objective, authorized paths, verification commands, and assigned Implementer/Reviewer.
5. **`<reports_dir>/`** — **Out-of-repo, append-only report box**. Agents MUST read reports only via explicit file paths cited in `HANDOFF.md` or user prompts—**never scan or glob `<reports_dir>` by default**.

---

## 3. Three Hard Gates (Non-Negotiable)

### Gate A — Anti-Overwrite
- **Single-Writer Governance**: Only one authorized writer may modify `<workspace>/.triad/` during a turn (by default, the Orchestrator after explicit human authorization, or the Implementer when delegated in `HANDOFF.md`).
- **Per-`<project>` Isolation**: When parallel work runs simultaneously, each task MUST write exclusively inside its assigned `<project>` subdirectory or isolated branch/worktree.
- **Re-Read Before Write**: Before editing any shared state file (`LEDGER.md`, `ACTIVE_THREADS.md`, `HANDOFF.md`), re-read the file immediately prior to writing so external edits are never clobbered.

### Gate B — Anti-Hallucination (Epistemic Hygiene)
- **Strict Tri-State Labeling**: Every claim in plans, ledgers, and reports MUST distinguish:
  - `FACT (Measured)`: Directly observed from a command output, file read, or test run executed in the current session.
  - `PARAPHRASE (Reported)`: Summarized from another agent's report or user note (must cite exact report path).
  - `UNKNOWN`: Not yet inspected or verified. Never guess to fill a gap.
- **Objective Body Only**: Report bodies record objective observations, file diffs, and command exit codes—no speculative confidence or unverifiable claims.
- **Git Is Ground Truth**: Never infer branch, staged state, or commit status from markdown prose. Always verify via live `git status` and `git log -n 3`.
- **Anti-Tailgating Discipline**: Formal repository Markdown files (`LEDGER.md`, `HANDOFF.md`, `WORKFLOW_SPEC.md`, `README.md`, etc.) MUST NOT contain self-referential status sentences that go stale the moment a commit lands (e.g., *"not yet reviewed in this round"*, *"pending commit"*, *"uncommitted changes"*, *"本轮尚未复核"*, *"待提交"*). Live commit/working-tree status MUST always be checked via `git status` / `git log`, and review status via explicit report paths in `<reports_dir>`.

### Gate C — Anti-Fragmentation (Session Health)
- Every **non-blind** report MUST end with a `## Session Health` section (context load, open loops, drift risk, handoff recommendation).
- When a thread crosses the handoff threshold (high context load, scope creep, or multi-task fatigue), the Orchestrator reconciles `ACTIVE_THREADS.md` and issues a clean handoff packet for a fresh session.
- **Exception**: Strict Blind Review reports MUST omit `Session Health` to keep blind sessions stateless and single-shot.

### Orchestrator Pre-Dispatch 3-Step Gate
Before issuing any `HANDOFF.md` or dispatching a turn to an Implementer or Reviewer, the Orchestrator MUST run this 3-step check:
1. **Check `ACTIVE_THREADS.md`**: Locate the target agent's active thread slot and assigned `<project>` scope.
2. **Inspect Most Recent 1 Report**: Read ONLY the explicit path of the target agent's most recent report in `<reports_dir>`, verifying its line-1 `Session: <thread-name>` binding and its `## Session Health` status (`GREEN` / `YELLOW` / `RED`).
3. **Enforce Rotation & Workstream Isolation**:
   - If `Session Health` hits a rotation threshold (`YELLOW` at task boundary or `RED`), rotate to a fresh thread **first** before dispatching new work.
   - If the candidate thread's most recent topic does NOT match the target workstream, raise a mandatory **RED FLAG (`CROSS-STREAM POLLUTION RISK`)** and require a fresh thread instead of reusing the mismatched session.

---

## 4. Standard 6-Stage Closed Loop

Follow this sequence for every non-trivial task:

```text
[1] Read-Only Planning (Orchestrator)
        │  Inspect workspace + explicit report paths; draft scope & HANDOFF.md proposal
        ▼
[2] Human Authorization (Gate)
        │  Human approves scope, role assignment, and explicit write permission
        ▼
[3] Implementation & Append-Only Report (Implementer)
        │  Implement authorized changes; run checks; write report to <reports_dir>
        │  (No auto-commit, no self-approval)
        ▼
[4] Tiered Independent / Blind Review (Non-Participating Reviewer)
        │  Read-only diff + live command verification; write review report to <reports_dir>
        │  (Use skill: triad-blind-review)
        ▼
[5] Human Arbitration & Controlled Git Commit (Human + Implementer)
        │  Human reviews findings, resolves disputes, authorizes exact commit scope
        ▼
[6] State Ledger Update & Archival (Orchestrator)
           Re-read and update LEDGER.md + ACTIVE_THREADS.md; archive completed handoff
           (Use skill: triad-handoff)
```

---

## 5. Change Tiers & Fast-Path Closing

- **Light Tier Batching**: Trivial documentation pointer updates, checkbox ticks, or non-behavioral housekeeping edits MAY be batched into the next **Heavy** milestone instead of triggering standalone review cycles.
- **Expected SHA-256 Fast-Path (`ACCEPTED_WITH_FOLLOW_UP`)**: When Stage 4 Independent Review returns verdict `ACCEPTED_WITH_FOLLOW_UP` accompanied by an exact micro-patch specification plus expected byte count and SHA-256 digest, and the Implementer applies the patch matching the exact byte count and SHA-256 with all required tests passing, Stage 4 re-review MAY be skipped to proceed directly to Stage 5 (Human Arbitration & Controlled Commit).

---

## 6. When to Load Companion Skills & Operational Appendices

- Loading or writing `HANDOFF.md`, writing to `<reports_dir>`, or checking `Session Health` thresholds → also follow **`triad-handoff`**.
- Performing read-only diff verification, live test reproduction, or strict context-isolated blind review → also follow **`triad-blind-review`**.
- Integrating an external 24×7 cloud single-primary agent (`[Module: <Name>]` isolation & one-way `UNVERIFIED` inbox) or locking SHA-256 fixtures on Windows (`core.autocrlf=true` + `.gitattributes` `-text`) → read [references/operational-appendices.md](references/operational-appendices.md).
