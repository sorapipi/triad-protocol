# Triad Protocol

[English](README.md) | **简体中文**

**面向工程与科研的多智能体协作协议，以文件为准，分离规划、实施和审查职责**

*Antigravity + Codex + Claude Code · 不绑定特定 CLI · 零依赖*

[![CI](https://github.com/sorapipi/triad-protocol/actions/workflows/ci.yml/badge.svg)](https://github.com/sorapipi/triad-protocol/actions/workflows/ci.yml)
[![Agent Skills 开放标准](https://img.shields.io/badge/Agent%20Skills-Open%20Standard-blue)](https://agentskills.io)
[![兼容的智能体](https://img.shields.io/badge/Agents-Antigravity%20%7C%20Codex%20%7C%20Claude%20Code-7c3aed)](#安装)
[![零依赖](https://img.shields.io/badge/CLI-Zero%20Dependencies%20(Node%20%E2%89%A518)-16a34a)](#cli-命令)
[![MIT 许可证](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

多个 AI 编程智能体在同一个科研或系统工程仓库中协作时，常常会**悄悄覆盖彼此的改动、放过自己引入的缺陷、误报测试结果或 Git 状态，还会在漫长的对话中逐渐偏离任务**。

**Triad Protocol** 把协作规则写进 Markdown 文件，打包成可单独安装的 [Agent Skills](https://agentskills.io)。Antigravity、Codex 和 Claude Code 按照**职责分离**的原则协作。仓库外的报告目录只允许追加新文件，零依赖的命令行工具负责校验项目状态和报告格式。

---

## 六个阶段如何形成闭环

```mermaid
flowchart LR
    P["1. 只读规划<br/>Antigravity · 协调者"]
    H1["2. 人工授权<br/>确认范围和写入权限"]
    I["3. 实施并提交报告<br/>Codex · 实施者"]
    R["4. 独立审查或盲审<br/>Claude Code · 只读"]
    H2["5. 人工裁决<br/>按授权执行 Git 提交"]
    L["6. 更新台账并归档<br/>Antigravity · 唯一写入者"]

    P --> H1 --> I --> R --> H2 --> L
    R -. "CHANGES_REQUESTED<br/>审查者不自行修改" .-> H2
    H2 -. "定向修补" .-> I
    L -. "会话健康度为 YELLOW 或 RED<br/>交接到新会话" .-> P
```

> **角色可以互换。** 每项任务都可以由 Codex 实施、Claude Code 审查，也可以反过来。无论如何分工，**智能体都不能对自己的改动作出最终验收结论**。

---

## 为什么使用 Triad Protocol？

| 常见问题 | 仅靠对话协调 | Triad Protocol 的做法 |
| :--- | :--- | :--- |
| **改动被悄悄覆盖** | 两个智能体同时写入状态文件或代码，后写入的一方覆盖了先前的改动 | `.triad/` 只由一方写入，各 `<project>` 的写入范围相互隔离，写入前必须重读文件 |
| **自己给自己放行** | 实施者写代码、跑检查，随后自行宣布通过 | 由未参与实施的智能体只读审查差异并现场运行命令。二级**严格盲审**完全隔离此前的对话与推理记录 |
| **进度失实** | 把“应该通过了”或“看起来已提交”当作事实 | 区分实测事实 `FACT (Measured)`、转述 `PARAPHRASE (Reported)` 和未知项 `UNKNOWN`，并现场执行 `git status` 和 `git log` |
| **长对话失焦** | 对话越长越容易偏离目标，换会话又丢失进度 | 仓库外的 `<reports_dir>` 只追加新文件，只按明确路径读取。通过报告末尾的 `Session Health` 和 `ACTIVE_THREADS.md` 管理会话交接 |
| **受制于特定厂商或 CLI** | 依赖专有的后台协调服务或容易失效的封装脚本 | 用 Markdown 文件和标准 `SKILL.md` 协作，支持 `.agents/skills/`、`.codex/skills/` 和 `.claude/skills/` |

---

## 安装

### 方式一：用 `skills.sh` 一键安装（推荐）

```bash
# 安装 Triad Protocol 的全部三个技能
npx skills add sorapipi/triad-protocol
```

也可以按需单独安装。

```bash
npx skills add sorapipi/triad-protocol --skill triad-protocol
npx skills add sorapipi/triad-protocol --skill triad-handoff
npx skills add sorapipi/triad-protocol --skill triad-blind-review
```

### 方式二：克隆仓库并同步到本地的三个技能目录

```bash
git clone https://github.com/sorapipi/triad-protocol.git
# 同步到指定项目工作区（.agents/skills、.codex/skills、.claude/skills）
node triad-protocol/scripts/triad.mjs sync --target /path/to/your-repo

# 或一次性同步到当前用户的全局技能目录（~/.gemini/config/skills、~/.codex/skills、~/.claude/skills）
node triad-protocol/scripts/triad.mjs sync --global
```

项目级同步（`--target`）会将三个技能复制到目标仓库的 `.agents/skills/`、`.codex/skills/` 与 `.claude/skills/`；全局同步（`--global`）会直接安装到 `~/.gemini/config/skills`、`~/.codex/skills` 与 `~/.claude/skills`（均支持通过 `--agents antigravity,codex,claude` 按需过滤）。

---

## 三步快速上手

以下命令假设当前目录下已有 `triad-protocol/` 仓库。请把示例路径和项目名替换为实际值。

### 第一步：初始化协作文件和仓库外的报告目录

```bash
node triad-protocol/scripts/triad.mjs init \
  --target /path/to/your-repo \
  --project my-solver \
  --reports-dir /path/to/my-solver-reports-box
```

`init` 会创建 `<workspace>/.triad/{WORKFLOW_SPEC,LEDGER,ACTIVE_THREADS,HANDOFF}.md`，并在仓库外建立只允许追加新文件的 `<reports_dir>`，让临时报告留在 Git 历史之外。

### 第二步：完成第一轮协作

1. **Antigravity（协调者）** 以只读方式查看 `.triad/WORKFLOW_SPEC.md` 和 `.triad/LEDGER.md`，起草 `.triad/HANDOFF.md`。
2. **你（授权人）** 核对任务范围，明确授权 Codex 实施。
3. **Codex（实施者）** 只改动获准的路径，现场运行验证命令，在 `<reports_dir>` 中新增一份报告。实施者不得自动提交代码或自行验收。
4. **Claude Code（盲审者）** 在新会话中**只接收任务目标与规格、`git diff` 和测试命令**。不要把 Codex 的报告交给它。盲审者现场运行检查，另写一份报告，给出 `APPROVED`、`CHANGES_REQUESTED` 或 `BLOCKED` 的结论。
5. **你（裁决人）** 根据审查结果决定是否批准 Git 提交，并授权 Antigravity 更新 `LEDGER.md`。

### 第三步：随时校验交接材料和报告

```bash
# 校验 .triad/ 下的协作文件
node triad-protocol/scripts/triad.mjs validate --state-dir /path/to/your-repo/.triad

# 校验非盲审的实施报告，检查三类信息标签和 Session Health
node triad-protocol/scripts/triad.mjs validate --report /path/to/reports/2026-01-15_01_codex_fix.md

# 校验二级严格盲审报告，要求包含 Blind Isolation Declaration，禁止包含 Session Health
node triad-protocol/scripts/triad.mjs validate --report /path/to/reports/2026-01-15_02_claude_blind-review.md --blind
```

---

## 内置的三个技能

三个技能均遵循 [Agent Skills 开放标准](https://agentskills.io)，仅在需要时加载 `references/` 中的参考资料。

| 技能 | 使用场景与职责 | 主要参考文件 |
| :--- | :--- | :--- |
| **`triad-protocol`** | 制定协作总则，包含角色边界、六阶段流程、派发前 3 步门禁、Light 档攒批与预期 SHA-256 快车道、防覆盖/防幻觉/反追尾/防割裂门禁 | `role-boundaries.md`、`ledger-template.md`、`workflow-spec-template.md`、`operational-appendices.md` |
| **`triad-handoff`** | 编写交接单 `HANDOFF.md`，管理仓库外只追加 `<reports_dir>`、非盲审报告首行 `Session:` 硬绑定、三栏归属审计表与 `Session Health` 轮换 | `handoff-template.md`、`report-template.md`、`session-health-rubric.md` |
| **`triad-blind-review`** | 执行一级独立审查或二级**严格盲审**（隔离历史 + 平台自动注入预检）、支持 `ACCEPTED_WITH_FOLLOW_UP` 预期哈希免二审、以只读方式现场验证 | `adversarial-checklist.md`、`blind-review-template.md` |

---

## 三项强制规则

1. **防止覆盖。** `.triad/` 只由一方维护。并行工作时，各 `<project>` 目录的写入权限严格隔离，写入前必须重读相关文件。
2. **防止误报与反追尾。** 每项陈述都要标明属于 `FACT (Measured)`、`PARAPHRASE (Reported)` 还是 `UNKNOWN`；正式仓库 Markdown 禁止写“本轮尚未复核 / 待提交”等一提交即过期的自指状态句，分支与提交状态一律以现场 `git status` / `git log` 为准。
3. **防止交接断档与派发前 3 步门禁。** 每份非盲审报告首行硬绑定 `Session: <thread-name>`、文末附 `## Session Health`（`GREEN` / `YELLOW` / `RED`）。协调者派发前必须核对 `ACTIVE_THREADS.md` 与目标端最近 1 份报告，触发阈值先换串，主题跨线强制红牌隔离。Light 档微小维护攒至下个 Heavy 里程碑合批；`ACCEPTED_WITH_FOLLOW_UP` 命中预期 SHA-256 且测试全过时可免二次复核直通人工裁决。

---

## 动手示例：二维热扩散（`examples/toy-heat-grid/`）

[示例项目](examples/toy-heat-grid/) 用一个完全虚构、可直接运行的二维热扩散求解器演示完整流程。

- **Codex** 添加二维 CFL 稳定性检查（`alpha * dt / dx^2 <= 0.25`），最初的 3 项单元测试全部通过。
- **Claude Code（二级严格盲审）** 在未读取 Codex 报告或对话的情况下，现场测试边界输入，发现两个问题。当 `dt = NaN` 时，`r > 0.25` 不成立，导致 `NaN` 悄悄传播。网格各行长度不一致时，计算结果也会出错。
- **人工裁决** 确认两项问题均为 `P1`。Codex 修复问题，将测试扩充至 5 项并全部跑通。Antigravity 在 `LEDGER.md` 中归档这一里程碑。

在本仓库根目录运行以下命令即可复现测试和校验过程。只需 Node.js 18 或更高版本，无需安装外部依赖。

```bash
node --test examples/toy-heat-grid/src/heat_grid.test.mjs
node scripts/triad.mjs validate --state-dir examples/toy-heat-grid/workspace-state --strict
node scripts/triad.mjs validate --report examples/toy-heat-grid/external-reports-box/2026-01-15_02_claude_blind-review.md --blind --strict
```

---

## CLI 命令

`scripts/triad.mjs` 可以直接在 Node.js 18 或更高版本上运行，无需安装外部包。

| 命令 | 用途 |
| :--- | :--- |
| `node scripts/triad.mjs init` | 创建 `.triad/` 协作与交接文件，以及仓库外的 `<reports_dir>` |
| `node scripts/triad.mjs sync` | 将全部技能同步到项目工作区（`.agents/`、`.codex/`、`.claude/`）或用户全局目录（`--global`：`~/.gemini/config/skills`、`~/.codex/skills`、`~/.claude/skills`） |
| `node scripts/triad.mjs validate` | 校验 `.triad/` 状态完整性（含反追尾 `[WARN]` 扫描）、非盲审报告首行 `Session:` 与 `Session Health`，以及盲审报告（含 `ACCEPTED_WITH_FOLLOW_UP`）合规性 |
| `node scripts/triad.mjs privacy-scan` | 发布前扫描指定目录，查找可能误写入的本地路径、邮箱地址和密钥等敏感信息 |

---

## 官方配套工具 — [`triad-relay`](https://github.com/sorapipi/triad-relay)

`triad-protocol` 自身保持纯粹的**文件优先与零后台常驻**定位。当你在多个项目与多个 AI 窗口间并行推进时，官方零依赖配套工具 [**`triad-relay`**](https://github.com/sorapipi/triad-relay) 直接只读架设在同一套 `.triad/` 契约与 `<reports_dir>` 规范之上——提供仅限 `127.0.0.1` 的本地任务看板、适配 Windows 防抖/静默/尾部校验的多项目报告盒监听、路由卡解析、桌面提醒以及 4 态防重贴闭环。

---

## 常见问题

**Codex 和 Claude Code 可以互换角色吗？能用其他兼容 Agent Skills 的工具吗？**

可以。权限和职责随协调者、实施者、审查者这三个角色分配。任何支持 `SKILL.md` 的智能体都能承担其中一个角色，前提是它不能验收自己的改动。

**为什么要把 `<reports_dir>` 放在 Git 仓库外？**

智能体报告积累得很快，容易让代码差异淹没在大量文档改动中，引发合并冲突，还可能让盲审者意外看到之前的讨论。将报告放在仓库外，每次只新增文件，并且只按明确指定的路径读取，既能让 Git 历史保持清晰，也能避免盲审者受到先前结论的影响。

---

## 许可证

[MIT](LICENSE) © 2026 sorapipi
