# Toy Demo: `toy-heat-grid` (2D Heat-Diffusion Numerical Solver)

> **100% Fictional Clean-Room Example** — This miniature 2D heat-diffusion solver exists solely to demonstrate how **Antigravity (Orchestrator)**, **Codex (Primary Implementer)**, and **Claude Code (Blind Reviewer)** collaborate end-to-end without overwriting each other, self-approving bugs, or losing context across threads.

---

## Run the Demo Locally (Zero Dependencies)

From the repository root:

```bash
# 1. Run the toy solver's live unit tests (Node >= 18 built-in test runner)
node --test examples/toy-heat-grid/src/heat_grid.test.mjs

# 2. Validate the sample .triad state files
node scripts/triad.mjs validate --state-dir examples/toy-heat-grid/workspace-state --strict

# 3. Validate the non-blind implementer reports and the strict blind review report
node scripts/triad.mjs validate --report examples/toy-heat-grid/external-reports-box/2026-01-15_01_codex_cfl-guard-impl.md --strict
node scripts/triad.mjs validate --report examples/toy-heat-grid/external-reports-box/2026-01-15_02_claude_blind-review.md --blind --strict
node scripts/triad.mjs validate --report examples/toy-heat-grid/external-reports-box/2026-01-15_03_codex_edge-case-patch.md --strict
```

---

## Walkthrough of the 6-Stage Triad Closed Loop

1. **Stage 1 — Read-Only Planning (Antigravity)**
   Antigravity inspected `heat_grid.mjs` in read-only mode, noted the missing 2D CFL numerical stability guard ($\alpha \Delta t / \Delta x^2 \le 0.25$), and drafted [`workspace-state/HANDOFF.md`](workspace-state/HANDOFF.md) assigning **Tier 2 (Strict Blind Review)**.
2. **Stage 2 — Human Authorization**
   The human approved `TASK-004`, authorizing Codex to write ONLY inside `examples/toy-heat-grid/src/` (no commits, no `.triad/` edits).
3. **Stage 3 — Primary Implementation (Codex)**
   Codex added the CFL stability check and unit tests, verified them live, and wrote append-only report [`2026-01-15_01_codex_cfl-guard-impl.md`](external-reports-box/2026-01-15_01_codex_cfl-guard-impl.md) (starting with line-1 `Session:` binding, the 3-column Attribution & Authorization Audit table, `FACT / PARAPHRASE / UNKNOWN`, and `Session Health: GREEN`).
4. **Stage 4 — Tier 2 Strict Blind Review (Claude Code)**
   In a fresh, context-isolated session (never reading Codex's report or chat history), Claude Code inspected ONLY the spec, `git diff`, and live test execution. It caught two `P1` edge cases Codex missed (`dx <= 0` / non-finite parameters and ragged grid rows) and wrote [`2026-01-15_02_claude_blind-review.md`](external-reports-box/2026-01-15_02_claude_blind-review.md) with verdict **`CHANGES_REQUESTED`** (omitting `Session Health` per blind-review rules).
5. **Stage 5 — Human Arbitration & Controlled Patch/Commit**
   The human upheld both `P1` findings and authorized a targeted patch by Codex. Codex patched the guards, added regression tests, wrote [`2026-01-15_03_codex_edge-case-patch.md`](external-reports-box/2026-01-15_03_codex_edge-case-patch.md), passed blind re-check, and executed the human-approved commit.
6. **Stage 6 — State Ledger Update & Archival (Antigravity)**
   Upon human authorization, Antigravity re-read and updated [`workspace-state/LEDGER.md`](workspace-state/LEDGER.md) and [`workspace-state/ACTIVE_THREADS.md`](workspace-state/ACTIVE_THREADS.md), archiving `TASK-004`.
