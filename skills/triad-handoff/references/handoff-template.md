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
- Include line-1 `Session: <thread-name>`, `FACT (Measured)`, `PARAPHRASE (Reported)`, `UNKNOWN`, live Git verification, and `## Session Health`.
- Stop immediately and report back if an out-of-scope blocker is discovered.
- **No Post-Report Modal**: After writing the report and outputting the concise conclusion + `Session Health`, end the turn immediately—do NOT invoke interactive question tools (e.g., `AskUserQuestion`) to offer drafting next-hop prompts.
```

## Native `triad-relay` Dispatch Wrapper (Default for Orchestrator Prompts)

When dispatching a prompt to Codex or Claude Code on a `triad-relay`-monitored workspace, wrap the prompt body with this routing header:

```text
项目: <project-id>
任务: <concise task title>
发往: <Codex | Claude Code> (<Exact Target Thread Title>)
预期报告匹配模式: <report-basename-glob.md>
回传目标: Antigravity / <Exact Current Thread Title>
回传模式: 自动摘录
---
<dispatch prompt body>
```
