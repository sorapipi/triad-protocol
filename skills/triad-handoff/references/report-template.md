# Append-Only Implementation / Coordination Report Template

Save as a **new file** in `<reports_dir>/YYYY-MM-DD_<seq>_<agent>_<slug>.md`. Never edit a previous report in place.
*Line-1 Rule*: Every non-blind report MUST start on line 1 with `Session: <thread-name>`.

```markdown
Session: <thread-name>

# Report — `<TASK-ID>: <Short Title>`

- **Date**: `YYYY-MM-DD`
- **Role / Agent**: `Implementer (Codex)` *(or `Orchestrator (Antigravity)`)*
- **Task Handoff**: `<workspace>/.triad/HANDOFF.md` (`<TASK-ID>`)
- **Report Mode**: `NON-BLIND`

## Attribution & Authorization Audit

| AI Execution & Review (Role & Session) | Git Local Commit Author (Operator Account Only) | Human Authorization Basis (Write vs. Commit) |
| :--- | :--- | :--- |
| `Implementer: Codex (<thread-name>)`; `Reviewer: <agent-or-TBD>` | `<git-user-or-N/A>` *(operator account only; does not imply execution agent or contribution)* | `Write: <authorized scope & ref>`; `Commit: <NOT_AUTHORIZED | authorized ref>` |

---

## 1. FACT (Measured)
*Only directly executed commands, exit codes, and observed file changes from this session.*

- **Modified Files** (from `git diff --stat`):
  - `<path/to/file>` (`+X / -Y`)
- **Verification Commands Executed**:
  - Command: `<exact command>`
  - Exit Code: `0`
  - Key Output: `<concise verbatim summary>`
- **Live Git State** (from `git status --short` & `git log -n 1 --oneline`):
  - Branch: `<branch-name>`
  - Working Tree: `<uncommitted changes list>`
  - Commit Status: `NOT_COMMITTED` *(pending Stage 4 review and Stage 5 Human Arbitration)*

## 2. PARAPHRASE (Reported)
*Summaries of prior reports or external notes—must cite exact path.*

- Per `<reports_dir>/<prior-report.md>`: `<brief summary>` *(or `None`)*

## 3. UNKNOWN
*Unverified edge cases, unrun environments, or open questions.*

- `<explicitly state what was NOT tested or verified>` *(or `None identified within authorized scope`)*

## 4. Next Gate
- Ready for Stage 4: `<Tier 1 Standard | Tier 2 Strict Blind>` review by `<Reviewer Agent>`.

---

## Session Health
- **Thread ID**: `<thread-id-from-ACTIVE_THREADS>`
- **Context Load**: `LOW` | `MEDIUM` | `HIGH`
- **Scope Drift Risk**: `LOW` | `MEDIUM` | `HIGH`
- **Open Loops**: `0` *(or list remaining items)*
- **Status**: `GREEN` | `YELLOW` | `RED`
- **Handoff Recommendation**: `CONTINUE` | `HANDOFF_AFTER_TASK` | `IMMEDIATE_FRESH_THREAD`
```
