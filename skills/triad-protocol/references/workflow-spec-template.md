# Workflow Specification Template (`WORKFLOW_SPEC.md`)

Use this template for `<workspace>/.triad/WORKFLOW_SPEC.md` so all three agents share identical commands, path boundaries, and verification contracts.

```markdown
# <project> — Triad Workflow Specification

## 1. Paths & Isolation
- **Workspace Root**: `<workspace>`
- **Governance Dir (Single-Writer)**: `<workspace>/.triad/`
- **Writable Project Scope**: `<workspace>/<project>/`
- **External Append-Only Report Box**: `<reports_dir>` (MUST live outside Git tracking; read by explicit path only)

## 2. Canonical Commands
- **Install / Setup**: `<command>`
- **Test / Verification**: `<command>`
- **Lint / Typecheck**: `<command>`
- **Git Status Check**: `git status --short && git log -n 3 --oneline`

## 3. Default Role Routing
- **Orchestrator**: Antigravity (read-only unless explicitly authorized per turn)
- **Primary Implementer**: Codex
- **Independent Reviewer**: Claude Code
- **Role Swap Allowed**: Yes (must be explicitly recorded in `HANDOFF.md` before implementation)

## 4. Review Tier Policy
- **Tier 1 (Standard Independent Review)**: Small docs/tests/config edits. Reviewer inspects `git diff` + runs verification commands.
- **Tier 2 (Strict Blind Review)**: Core algorithms, numerical code, security/auth, state machines, or concurrency. Reviewer receives ONLY the objective spec, `git diff`, and verification commands—zero prior conversation history or implementer reasoning.

## 5. Git Commit Policy
- No auto-commit and no auto-push by any agent.
- Implementer commits ONLY after Stage 4 review passes and Stage 5 Human Arbitration specifies the commit scope and message.
```
