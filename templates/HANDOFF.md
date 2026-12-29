# Task Handoff Packet — `<TASK-ID>`

- **Status**: `DRAFT`
- **Project Scope**: `{{PROJECT}}`
- **Orchestrator**: Antigravity
- **Implementer**: Codex
- **Independent Reviewer**: Claude Code
- **Review Tier**: `Tier 1 (Standard)`
- **Target Report Box**: `{{REPORTS_DIR}}`

---

## 1. Objective
<Define the concrete engineering or research goal and why it is needed.>

## 2. Authorized Write Scope
- Allowed paths:
  - `{{WORKSPACE}}/{{PROJECT}}/...`
- Forbidden paths:
  - `{{WORKSPACE}}/.triad/`
  - Any path outside `{{PROJECT}}`

## 3. Explicit Reference Inputs (Read Only These Paths)
- `{{WORKSPACE}}/.triad/WORKFLOW_SPEC.md`
- `{{WORKSPACE}}/.triad/LEDGER.md`

## 4. Verification Contract (Must Run Live)
1. `<exact test command>`
2. `git status --short && git diff --stat`

## 5. Deliverables & Stop Conditions
- Implement authorized edits only; **do NOT commit or push**.
- Write an append-only report to `{{REPORTS_DIR}}/YYYY-MM-DD_01_codex_<slug>.md`.
- Strictly separate `FACT (Measured)`, `PARAPHRASE (Reported)`, and `UNKNOWN`.
- End non-blind reports with `## Session Health`.
- Stop and escalate if an out-of-scope dependency or blocker appears.
