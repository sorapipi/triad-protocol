# State Ledger Template (`LEDGER.md`)

Use this template for `<workspace>/.triad/LEDGER.md`. Keep entries concise, objective, and grounded in measured facts or cited report paths.

```markdown
# <project> — Triad State Ledger

- **Workspace**: `<workspace>`
- **Report Box**: `<reports_dir>` (out-of-repo, append-only; read by explicit path only)
- **Last Verified Git HEAD**: `<commit-sha-or-UNCOMMITTED>` (verified via `git log -n 1`)
- **Last Updated**: `YYYY-MM-DD` by `<role / agent>` (authorized by Human)

---

## 1. Milestone Progress

| ID | Task / Milestone | Status | Implementer | Reviewer | Verified Commit / Report Path |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 | `<short task title>` | `IN_PROGRESS` | Codex | Claude Code | `<reports_dir>/YYYY-MM-DD_01_...md` |

*Allowed statuses*: `PLANNED`, `AUTHORIZED`, `IMPLEMENTED`, `IN_REVIEW`, `CHANGES_REQUESTED`, `VERIFIED`, `ARCHIVED`, `BLOCKED`.

---

## 2. Active Action Queue

1. `[NEXT]` `<exact next action and owner role>`
2. `[WAIT]` `<blocked item and required human decision>`

---

## 3. Epistemic Snapshot

- **FACT (Measured)**: `<only directly verified test/git/build observations>`
- **PARAPHRASE (Reported)**: `<summary of another agent's report with exact file path>`
- **UNKNOWN**: `<open questions or unverified hypotheses>`

---

## 4. Decision Log (Human Arbitrations)

| Date | Decision | Scope Impact | Reference |
| :--- | :--- | :--- | :--- |
| `YYYY-MM-DD` | `<human decision summary>` | `<paths or milestone IDs>` | `<report path or commit>` |
```
