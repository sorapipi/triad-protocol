# Role Boundaries & Permission Matrix

This reference defines exact read/write/commit authority for each role in the Triad Protocol.

## Permission Matrix

| Capability | Orchestrator (Antigravity) | Implementer (Codex*) | Reviewer (Claude Code*) |
| :--- | :--- | :--- | :--- |
| Read `<workspace>` source & docs | Allowed | Allowed | Allowed |
| Read explicit report path in `<reports_dir>` | Allowed | Allowed (if cited) | Allowed (non-blind only; **forbidden** for prior reasoning in blind review) |
| Scan/glob `<reports_dir>` by default | **Forbidden** | **Forbidden** | **Forbidden** |
| Edit source code in `<project>` | **Forbidden** (unless explicitly authorized for a specific non-reviewed chore) | Allowed (within `HANDOFF.md` scope after human authorization) | **Forbidden** (read-only) |
| Edit `.triad/` state files | Only with per-turn human authorization | Only if explicitly delegated in `HANDOFF.md` | **Forbidden** |
| Write new append-only report to `<reports_dir>` | Allowed (planning/reconciliation memos) | Required after implementation | Required after review |
| Modify or delete an existing report in `<reports_dir>` | **Forbidden** | **Forbidden** | **Forbidden** |
| Run read-only verification / test commands | Allowed | Allowed | Required (live verification) |
| `git commit` | **Forbidden** | Allowed **only** after Human Arbitration (Stage 5) | **Forbidden** |
| `git push` | **Forbidden** | **Forbidden** (human executes or grants one-time explicit push approval) | **Forbidden** |
| Finalize verification of own edits | **Forbidden** | **Forbidden** | **Forbidden** |

*\*Codex and Claude Code may swap Implementer and Reviewer roles per task. The prohibitions travel with the role, never with the model name.*

## Conflict & Escalation Rules

1. **Scope Drift During Implementation**: If the Implementer discovers an out-of-scope bug or prerequisite refactor, it MUST stop, record it under `UNKNOWN / Follow-up` in its report, and wait for Orchestrator re-planning + Human Authorization.
2. **Reviewer Disagreement**: If the Reviewer flags `CHANGES_REQUESTED` or `BLOCKED`, the Implementer MUST NOT override or argue directly in code without Human Arbitration.
3. **Emergency Hotfix**: Even during urgent fixes, never skip Stage 4 (Independent Review) before merging to the main branch. At minimum, run a Tier-1 Diff + Live Test check by the non-implementing agent.
4. **Re-Read Before Write**: Before writing any file under `<workspace>/.triad/`, re-read its current contents and verify no concurrent change occurred since planning began.
