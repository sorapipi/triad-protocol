# Triad Protocol

**English** | [简体中文](README.zh-CN.md)

**File-First, Separation-of-Powers Collaboration Protocol for Multi-Agent Engineering & Research**
*(Antigravity + Codex + Claude Code — Zero CLI Lock-In, Zero Dependencies)*

[![CI](https://github.com/sorapipi/triad-protocol/actions/workflows/ci.yml/badge.svg)](https://github.com/sorapipi/triad-protocol/actions/workflows/ci.yml)
[![Agent Skills Standard](https://img.shields.io/badge/Agent%20Skills-Open%20Standard-blue)](https://agentskills.io)
[![Compatible Agents](https://img.shields.io/badge/Agents-Antigravity%20%7C%20Codex%20%7C%20Claude%20Code-7c3aed)](#install)
[![Zero Dependencies](https://img.shields.io/badge/CLI-Zero%20Dependencies%20(Node%20%E2%89%A518)-16a34a)](#cli-commands)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Running multiple AI coding agents on a serious research or systems repository usually breaks down in four predictable ways: **agents silently overwrite each other, self-approve their own bugs, hallucinate test/Git status, and degrade across bloated chat threads.**

**Triad Protocol** is not another prompt pack. It is a **file-first governance protocol** packaged as modular [Agent Skills](https://agentskills.io) that enforces **Separation of Powers** across **Antigravity**, **Codex**, and **Claude Code** using plain Markdown contracts, an external append-only report box, and a zero-dependency validator CLI.

---

## How the 6-Stage Closed Loop Works

```mermaid
flowchart LR
    P["1. Read-Only Planning<br/>(Antigravity · Orchestrator)"]
    H1["2. Human Authorization<br/>(Scope + Write Gate)"]
    I["3. Implementation + Report<br/>(Codex · Implementer)"]
    R["4. Independent / Blind Review<br/>(Claude Code · Read-Only)"]
    H2["5. Human Arbitration<br/>& Controlled Git Commit"]
    L["6. Ledger Update & Archival<br/>(Antigravity · Single-Writer)"]

    P --> H1 --> I --> R --> H2 --> L
    R -. "CHANGES_REQUESTED<br/>(no self-edit)" .-> H2
    H2 -. "Targeted Patch" .-> I
    L -. "Session Health YELLOW/RED<br/>Fresh-Thread Handoff" .-> P
```

> **Role Swapping**: Codex and Claude Code can swap Implementer and Reviewer roles on any task—the only iron rule is **the agent that wrote the code can never finalize verification of that code**.

---

## Why Triad Protocol?

| Failure Mode | Ad-Hoc Multi-Agent Chat | Triad Protocol |
| :--- | :--- | :--- |
| **Silent Overwrites** | Two agents edit state or code simultaneously and clobber each other | Single-writer `.triad/` governance, per-`<project>` write isolation, mandatory re-read before write |
| **Self-Approval Bias** | Implementer writes code, runs its own checks, and declares "LGTM" | Non-participating agent performs read-only diff + live command verification (Tier 2 **Strict Blind Review** reads zero prior chat/reasoning) |
| **Hallucinated Progress** | Agent summarizes what it *thinks* passed or what *looks* committed | Tri-state epistemic tags (`FACT (Measured)` / `PARAPHRASE (Reported)` / `UNKNOWN`) + mandatory live `git status` / `git log` |
| **Context Rot & Chat Bloat** | Long threads drift silently; switching chats loses state | Out-of-repo append-only `<reports_dir>` (explicit-path read only) + mandatory `Session Health` footer & `ACTIVE_THREADS.md` rotation |
| **Vendor / CLI Lock-In** | Requires proprietary orchestrator daemons or brittle wrapper scripts | 100% file-first Markdown + standard `SKILL.md` across `.agents/skills/`, `.codex/skills/`, and `.claude/skills/` |

---

## Install

### Option 1: One-Command Install via `skills.sh` CLI (Recommended)

```bash
# Install all 3 Triad Protocol skills
npx skills add sorapipi/triad-protocol
```

Or install individual skills selectively:

```bash
npx skills add sorapipi/triad-protocol --skill triad-protocol
npx skills add sorapipi/triad-protocol --skill triad-handoff
npx skills add sorapipi/triad-protocol --skill triad-blind-review
```

### Option 2: Clone & Sync All Three Agent Directories Locally

```bash
git clone https://github.com/sorapipi/triad-protocol.git
# Sync into a specific project workspace (.agents/skills, .codex/skills, .claude/skills)
node triad-protocol/scripts/triad.mjs sync --target /path/to/your-repo

# Or sync once to your user-global skill directories (~/.gemini/config/skills, ~/.codex/skills, ~/.claude/skills)
node triad-protocol/scripts/triad.mjs sync --global
```

Workspace sync (`--target`) copies all three skills into `.agents/skills/`, `.codex/skills/`, and `.claude/skills/`. Global sync (`--global`) installs them directly into `~/.gemini/config/skills`, `~/.codex/skills`, and `~/.claude/skills` (supports `--agents antigravity,codex,claude` filtering).

---

## 3-Step Quickstart

### 1. Scaffold Governance Files & External Report Box
```bash
node triad-protocol/scripts/triad.mjs init \
  --target /path/to/your-repo \
  --project my-solver \
  --reports-dir /path/to/my-solver-reports-box
```
This creates `<workspace>/.triad/{WORKFLOW_SPEC,LEDGER,ACTIVE_THREADS,HANDOFF}.md` and an out-of-repo append-only `<reports_dir>` so ephemeral agent reports never pollute your Git history.

### 2. Run Your First Triad Loop
1. **Antigravity (Orchestrator)**: Ask it to read `.triad/WORKFLOW_SPEC.md` and `.triad/LEDGER.md` in read-only mode and draft `.triad/HANDOFF.md`.
2. **You (Human Gate)**: Review the scope and explicitly authorize the Implementer (`Codex`).
3. **Codex (Implementer)**: Implements only the authorized paths, runs verification commands live, and writes a new append-only report to `<reports_dir>` (no auto-commit, no self-approval).
4. **Claude Code (Blind Reviewer)**: In a fresh thread, give it **only** the objective spec, `git diff`, and test command (never Codex's report). It runs live checks and writes an append-only review report with verdict `APPROVED`, `CHANGES_REQUESTED`, or `BLOCKED`.
5. **You (Human Arbitration)**: Approve controlled Git commit and authorize Antigravity to update `LEDGER.md`.

### 3. Validate Handoff Packets & Reports Anytime
```bash
# Validate .triad/ governance files
node triad-protocol/scripts/triad.mjs validate --state-dir /path/to/your-repo/.triad

# Validate a non-blind implementer report (enforces Tri-State tags + Session Health)
node triad-protocol/scripts/triad.mjs validate --report /path/to/reports/2026-01-15_01_codex_fix.md

# Validate a Tier 2 Strict Blind Review report (enforces Blind Isolation Declaration & forbids Session Health)
node triad-protocol/scripts/triad.mjs validate --report /path/to/reports/2026-01-15_02_claude_blind-review.md --blind
```

---

## Modular Skills Included

All skills follow the [Agent Skills Open Standard](https://agentskills.io) with progressive disclosure (`references/` loaded only when needed):

| Skill | Trigger & Responsibility | Key References |
| :--- | :--- | :--- |
| **`triad-protocol`** | Master constitution: role boundaries, 6-stage loop, Pre-Dispatch 3-Step Gate, Light batching + SHA-256 fast-path, anti-overwrite / anti-hallucination / anti-tailgating / anti-fragmentation gates | `role-boundaries.md`, `ledger-template.md`, `workflow-spec-template.md`, `operational-appendices.md` |
| **`triad-handoff`** | Task handoff packets (`HANDOFF.md`), out-of-repo append-only `<reports_dir>`, line-1 `Session:` binding, 3-column attribution audit table, `Session Health` & `ACTIVE_THREADS.md` rotation | `handoff-template.md`, `report-template.md`, `session-health-rubric.md` |
| **`triad-blind-review`** | Tier 1 independent review & Tier 2 **Strict Blind Review** (zero history + platform auto-injection pre-check), `ACCEPTED_WITH_FOLLOW_UP` SHA-256 fast-path, read-only live verification | `adversarial-checklist.md`, `blind-review-template.md` |

---

## Three Hard Gates

1. **Anti-Overwrite**: Single-writer governance for `.triad/`, strict per-`<project>` directory isolation for parallel work, and mandatory re-read before write.
2. **Anti-Hallucination & Anti-Tailgating**: Every claim is explicitly separated into `FACT (Measured)`, `PARAPHRASE (Reported)`, or `UNKNOWN`; commit/branch status is always checked via live Git commands, and repo Markdown forbids stale-on-commit self-referential status sentences.
3. **Anti-Fragmentation & Pre-Dispatch Gate**: Every non-blind report opens with line-1 `Session: <thread-name>` and closes with `## Session Health` (`GREEN` / `YELLOW` / `RED`). Before dispatching any turn, the Orchestrator runs the 3-step pre-dispatch check (reconcile `ACTIVE_THREADS.md`, inspect the target's latest report, rotate on threshold or red-flag cross-stream topic mismatch). Light housekeeping edits batch into Heavy milestones, and `ACCEPTED_WITH_FOLLOW_UP` with verified expected SHA-256 skips redundant second reviews.

---

## Interactive Toy Demo (`examples/toy-heat-grid/`)

See the full protocol in action on a 100% fictional, runnable 2D heat-diffusion solver (`examples/toy-heat-grid/`):
- **Codex** adds a 2D CFL stability check (`alpha * dt / dx^2 <= 0.25`) and passes 3 unit tests.
- **Claude Code (Tier 2 Strict Blind Review)**—without reading Codex's report or chat—runs live adversarial probes and catches a silent `NaN` propagation bug (`dt = NaN` bypasses `r > 0.25`) plus ragged-grid corruption.
- **Human Arbitration** upholds both `P1` findings; Codex patches them, expands the suite to 5 passing tests, and Antigravity archives the milestone in `LEDGER.md`.

Run it yourself (zero dependencies, Node >= 18):

```bash
node --test examples/toy-heat-grid/src/heat_grid.test.mjs
node scripts/triad.mjs validate --state-dir examples/toy-heat-grid/workspace-state --strict
node scripts/triad.mjs validate --report examples/toy-heat-grid/external-reports-box/2026-01-15_02_claude_blind-review.md --blind --strict
```

---

## CLI Commands

`scripts/triad.mjs` runs on plain Node.js (>= 18) with zero external packages:

| Command | Purpose |
| :--- | :--- |
| `node scripts/triad.mjs init` | Scaffold `.triad/` handoff files and out-of-repo `<reports_dir>` |
| `node scripts/triad.mjs sync` | Copy all skills into workspace (`.agents/`, `.codex/`, `.claude/`) or user-global (`--global`: `~/.gemini/config/skills`, `~/.codex/skills`, `~/.claude/skills`) |
| `node scripts/triad.mjs validate` | Audit `.triad/` state integrity (with anti-tailgating warnings) and non-blind (`Session:` line-1 + `Session Health`) / blind (`ACCEPTED_WITH_FOLLOW_UP`) report compliance |
| `node scripts/triad.mjs privacy-scan` | Scan a directory for accidental local paths, emails, or secret patterns before publishing |

---

## Official Companion — [`triad-relay`](https://github.com/sorapipi/triad-relay)

`triad-protocol` stays intentionally **file-first and daemon-free**. When running multiple agents across projects in parallel, the official zero-dependency companion [**`triad-relay`**](https://github.com/sorapipi/triad-relay) sits read-only on top of the exact same `.triad/` contracts and `<reports_dir>` formats—providing a `127.0.0.1` local task board, Windows-safe report-box watching, routing-card parsing, desktop notifications, and a 4-state anti-duplicate-relay workflow.

---

## FAQ

**Can I swap Codex and Claude Code, or use other Agent Skills-compatible tools?**
Yes. Role boundaries travel with the *role* (Orchestrator / Implementer / Reviewer), not the model brand. Any agent supporting `SKILL.md` can fill any slot as long as no agent verifies its own edits.

**Why keep `<reports_dir>` outside the Git repository?**
Agent reports accumulate quickly and create noisy diffs, merge conflicts, and accidental context leaks during blind reviews. Keeping `<reports_dir>` out-of-repo, append-only, and explicit-path-only keeps your Git history clean and blind reviews truly blind.

---

## License

[MIT](LICENSE) © 2026 sorapipi
