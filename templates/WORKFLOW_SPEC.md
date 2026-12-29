# {{PROJECT}} — Triad Workflow Specification

## 1. Paths & Isolation
- **Workspace Root**: `{{WORKSPACE}}`
- **Governance Dir (Single-Writer)**: `{{WORKSPACE}}/.triad/`
- **Writable Project Scope**: `{{WORKSPACE}}/{{PROJECT}}/`
- **External Append-Only Report Box**: `{{REPORTS_DIR}}` *(outside Git tracking; read by explicit path only)*

## 2. Canonical Commands
- **Install / Setup**: `<replace-with-setup-command>`
- **Test / Verification**: `<replace-with-test-command>`
- **Lint / Typecheck**: `<replace-with-lint-command>`
- **Git Status Check**: `git status --short && git log -n 3 --oneline`

## 3. Default Role Routing
- **Orchestrator**: Antigravity (read-only by default; per-turn human authorization required for `.triad/` edits)
- **Primary Implementer**: Codex
- **Independent Reviewer**: Claude Code
- **Role Swap Allowed**: Yes (record explicitly in `HANDOFF.md` before implementation)

## 4. Review Tier Policy
- **Tier 1 (Standard Independent Review)**: Routine fixes, docs, tests, minor refactors.
- **Tier 2 (Strict Blind Review)**: Core algorithms, numerical code, concurrency, security, or schema changes (zero prior chat history or implementer reasoning).

## 5. Git Commit Policy
- Never auto-commit or auto-push.
- Controlled commits occur ONLY at Stage 5 after Stage 4 review passes and Human Arbitration approves the commit scope.
