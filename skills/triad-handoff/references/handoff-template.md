# Task Handoff Packet Template (`HANDOFF.md`)

Write to `<workspace>/.triad/HANDOFF.md` (after re-reading the file first) and obtain explicit Human Authorization before implementation starts.

```markdown
# Task Handoff Packet — `<TASK-ID>`

- **Status**: `DRAFT` | `AUTHORIZED` | `IMPLEMENTED` | `IN_REVIEW` | `VERIFIED`
- **Project Scope**: `<project>`
- **Orchestrator**: Antigravity
- **Implementer**: Codex *(or Claude Code if swapped)*
- **Independent Reviewer**: Claude Code *(or Codex if swapped; MUST differ from Implementer)*
- **Review Tier**: `Tier 1 (Standard)` | `Tier 2 (Strict Blind)`
- **Target Report Box**: `<reports_dir>`

---

## 1. Objective
<Clear, testable statement of what must change and why.>

## 2. Authorized Write Scope
- Allowed paths:
  - `<workspace>/<project>/src/...`
  - `<workspace>/<project>/tests/...`
- Forbidden paths:
  - `<workspace>/.triad/` *(unless explicitly authorized below)*
  - Any file outside `<project>`

## 3. Explicit Reference Inputs (Read Only These Paths)
- `<workspace>/.triad/WORKFLOW_SPEC.md`
- `<reports_dir>/<explicit-report-file.md>` *(omit for Strict Blind Review briefs)*

## 4. Verification Contract (Must Run Live)
1. `<exact test command>`
2. `<exact lint/typecheck command>`
3. `git status --short && git diff --stat`

## 5. Deliverables & Stop Conditions
- Implement authorized changes only; **do NOT commit or push**.
- Write an append-only report to `<reports_dir>/YYYY-MM-DD_<seq>_<agent>_<slug>.md`.
- Include `FACT (Measured)`, `PARAPHRASE (Reported)`, `UNKNOWN`, live Git verification, and `## Session Health`.
- Stop immediately and report back if an out-of-scope blocker is discovered.
```
