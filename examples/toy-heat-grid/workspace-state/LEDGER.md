# toy-heat-grid — Triad State Ledger

- **Workspace**: `<workspace>`
- **Report Box**: `<reports_dir>` (append-only; explicit-path read only)
- **Last Verified Git HEAD**: `a1b2c3d` *(fictional demo commit SHA; always verify live via `git log -n 1`)*
- **Last Updated**: `2026-01-15` by `Orchestrator (Antigravity)` (authorized by Human)

---

## 1. Milestone Progress

| ID | Task / Milestone | Status | Implementer | Reviewer | Verified Commit / Report Path |
| :--- | :--- | :--- | :--- | :--- | :--- |
| TASK-004 | Enforce 2D CFL stability & parameter guards in `stepHeat2D` | `ARCHIVED` | Codex | Claude Code (Tier 2 Blind) | `<reports_dir>/2026-01-15_03_codex_edge-case-patch.md` |

---

## 2. Active Action Queue

1. `[DONE]` `TASK-004` completed full 6-stage loop and passed blind verification.
2. `[NEXT]` Orchestrator (Antigravity): Await human topic selection for `TASK-005`.

---

## 3. Epistemic Snapshot

- **FACT (Measured)**: `node --test examples/toy-heat-grid/src/heat_grid.test.mjs` passes all 5 tests (0 failures).
- **PARAPHRASE (Reported)**: Per `<reports_dir>/2026-01-15_02_claude_blind-review.md`, blind review initially flagged `P1` findings F1 (`dx <= 0` / non-finite params) and F2 (ragged/non-finite grids); per `<reports_dir>/2026-01-15_03_codex_edge-case-patch.md`, both were patched with regression tests.
- **UNKNOWN**: Performance characteristics on grids larger than 1000x1000 have not been benchmarked.

---

## 4. Decision Log (Human Arbitrations)

| Date | Decision | Scope Impact | Reference |
| :--- | :--- | :--- | :--- |
| `2026-01-15` | Upheld Claude Code blind-review findings F1 & F2; authorized targeted Codex patch | `examples/toy-heat-grid/src/` | `<reports_dir>/2026-01-15_02_claude_blind-review.md` |
| `2026-01-15` | Authorized controlled commit and ledger archival after re-verification | `examples/toy-heat-grid/` | `<reports_dir>/2026-01-15_03_codex_edge-case-patch.md` |
