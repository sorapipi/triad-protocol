# Task Handoff Packet — `TASK-004`

- **Status**: `VERIFIED`
- **Project Scope**: `toy-heat-grid`
- **Orchestrator**: Antigravity
- **Implementer**: Codex
- **Independent Reviewer**: Claude Code
- **Review Tier**: `Tier 2 (Strict Blind)`
- **Target Report Box**: `<reports_dir>`

---

## 1. Objective
Enforce the 2D explicit finite-difference CFL stability criterion (`alpha * dt / dx^2 <= 0.25`) and strict input validation in `stepHeat2D`, with reproducible unit tests covering valid diffusion and invalid/unstable inputs.

## 2. Authorized Write Scope
- Allowed paths:
  - `examples/toy-heat-grid/src/heat_grid.mjs`
  - `examples/toy-heat-grid/src/heat_grid.test.mjs`
- Forbidden paths:
  - `examples/toy-heat-grid/workspace-state/`
  - Any path outside `examples/toy-heat-grid/src/`

## 3. Explicit Reference Inputs (Read Only These Paths)
- `examples/toy-heat-grid/workspace-state/WORKFLOW_SPEC.md`
- `examples/toy-heat-grid/workspace-state/LEDGER.md`

## 4. Verification Contract (Must Run Live)
1. `node --check examples/toy-heat-grid/src/heat_grid.mjs`
2. `node --test examples/toy-heat-grid/src/heat_grid.test.mjs`
3. `git status --short && git diff --stat`

## 5. Deliverables & Stop Conditions
- Implement authorized changes only; **do NOT commit or push**.
- Write an append-only report to `<reports_dir>/2026-01-15_01_codex_cfl-guard-impl.md`.
- Hand off to Claude Code for Tier 2 Strict Blind Review (pass ONLY the objective spec, `git diff`, and verification commands—never Codex's report).
