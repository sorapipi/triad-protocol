# Session Health Rubric & Thread Transition Protocol

Use this rubric to decide when an agent session should continue or hand off to a fresh thread.

## Threshold Table

| Signal | `GREEN` (Continue) | `YELLOW` (Hand Off at Boundary) | `RED` (Stop & Rotate Immediately) |
| :--- | :--- | :--- | :--- |
| **Context Load** | < 50% window, recent tool outputs still sharp | 50%–75% window, or > 2 completed tasks in one thread | > 75% window, compaction occurred, or repeating earlier mistakes |
| **Scope Drift** | Strictly inside current `HANDOFF.md` | Tangential findings accumulating | Mixing two unrelated tasks or touching unauthorized directories |
| **Open Loops** | 0–1 tracked items | 2–3 deferred follow-ups | Unresolved contradictions between files and memory |
| **Action** | Continue current task | Finish current report, then rotate thread | Halt edits, write partial report, let Orchestrator rotate thread |

## Orchestrator Thread-Rotation Checklist

When rotating a `YELLOW` or `RED` thread:
1. **Re-read** `<workspace>/.triad/ACTIVE_THREADS.md` and `<workspace>/.triad/LEDGER.md`.
2. Confirm the retiring thread's final report exists at its explicit path in `<reports_dir>`.
3. Mark the retiring row `CLOSED` in `ACTIVE_THREADS.md` with its final report filename.
4. Register the new thread row as `ACTIVE` with its assigned `<project>` scope.
5. Give the fresh thread ONLY:
   - `WORKFLOW_SPEC.md`
   - `LEDGER.md`
   - Active `HANDOFF.md`
   - Exact cited report path(s) needed for the next step (never dump full chat logs).
