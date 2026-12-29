# Independent / Blind Review Report Template

Save as a **new append-only file** in `<reports_dir>/YYYY-MM-DD_<seq>_<reviewer>_<slug>.md`.
*Note: For Strict Blind Reviews, keep the Blind Isolation Declaration and OMIT `## Session Health`.*

```markdown
# Review Report — `<TASK-ID>: <Short Title>`

- **Date**: `YYYY-MM-DD`
- **Reviewer**: `Independent Reviewer (Claude Code)` *(or `Codex` if swapped)*
- **Review Tier**: `Tier 2 (Strict Blind)` *(or `Tier 1 (Standard)`)*
- **Verdict**: `APPROVED` | `ACCEPTED_WITH_FOLLOW_UP` | `CHANGES_REQUESTED` | `BLOCKED`

---

## Blind Isolation Declaration
- **Implemented Any Part of This Change**: `NO`
- **Read Prior Conversation / Implementer Reasoning**: `NO` *(for Tier 2 Strict Blind)*
- **Platform Auto-Injection Pre-Check**: `PASS (last 5 commits, branch name, and changed paths contain no answer spoilers)` *(or `ISOLATED_EXTERNAL_DIR`)*
- **Inputs Inspected**: `<exact file paths and git diff command only>`

---

## 1. FACT (Measured)
*Live commands executed directly by Reviewer in this session.*

- **Live Git Inspection**:
  - Command: `git status --short && git diff --stat`
  - Observed Files: `<list>`
- **Live Test / Verification Execution**:
  - Command: `<exact command>`
  - Exit Code: `<0 | non-zero>`
  - Observed Result: `<concise verbatim output>`

## 2. Findings

| ID | Severity | Location | Measured Issue / Reproduction | Minimal Fix Direction |
| :--- | :--- | :--- | :--- | :--- |
| F1 | `P1` | `<file:line>` | `<exact failing input or boundary defect>` | `<concise fix direction without editing code>` |

*(If no findings: write `None — all checked invariants passed live verification.`)*

### Expected Micro-Patch Verification *(Include ONLY when Verdict is `ACCEPTED_WITH_FOLLOW_UP`)*

| Target File | Expected Bytes | Expected SHA-256 | Required Live Test Command |
| :--- | ---: | :--- | :--- |
| `<path/to/file>` | `<bytes>` | `<64-hex-sha256>` | `<exact test command>` |

*Fast-Path Rule*: If the Implementer hits the exact byte count and SHA-256 above and all required live tests pass, skip a second review cycle and proceed directly to Stage 5 Human Arbitration & controlled commit.

## 3. PARAPHRASE (Reported)
- `None` *(Strict Blind Review relies only on direct measurements and the objective spec.)*

## 4. UNKNOWN
- `<any environment, scale, or checklist dimension not verified in this session>`

## 5. Handoff to Stage 5 (Human Arbitration)
- Recommended action: `<Approve controlled commit | Return to Implementer for targeted patch on F1..Fn>`
```
