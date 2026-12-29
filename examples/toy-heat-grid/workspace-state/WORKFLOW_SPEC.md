# toy-heat-grid — Triad Workflow Specification

## 1. Paths & Isolation
- **Workspace Root**: `<workspace>`
- **Governance Dir (Single-Writer)**: `<workspace>/examples/toy-heat-grid/workspace-state/`
- **Writable Project Scope**: `<workspace>/examples/toy-heat-grid/src/`
- **External Append-Only Report Box**: `<reports_dir>` *(simulated in this repo under `examples/toy-heat-grid/external-reports-box/`)*

## 2. Canonical Commands
- **Install / Setup**: None required (zero-dependency Node.js >= 18 ESM)
- **Test / Verification**: `node --test examples/toy-heat-grid/src/heat_grid.test.mjs`
- **Lint / Typecheck**: `node --check examples/toy-heat-grid/src/heat_grid.mjs`
- **Git Status Check**: `git status --short && git log -n 3 --oneline`

## 3. Default Role Routing
- **Orchestrator**: Antigravity (read-only by default)
- **Primary Implementer**: Codex
- **Independent Reviewer**: Claude Code
- **Role Swap Allowed**: Yes (recorded in `HANDOFF.md`)

## 4. Review Tier Policy
- **Tier 1 (Standard Independent Review)**: README and test-only updates.
- **Tier 2 (Strict Blind Review)**: Mandatory for numerical stencil and stability logic in `src/heat_grid.mjs`.

## 5. Git Commit Policy
- Never auto-commit or auto-push.
- Controlled commit executes ONLY after Stage 4 `APPROVED` verdict and Stage 5 Human Arbitration.
