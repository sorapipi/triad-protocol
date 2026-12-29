#!/usr/bin/env node
/**
 * triad.mjs — Zero-dependency CLI for the Triad Protocol
 * Supports: init | sync | validate | privacy-scan
 * Requires: Node.js >= 18 (ESM, built-in modules only)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SKILLS_SRC = path.join(REPO_ROOT, "skills");
const TEMPLATES_SRC = path.join(REPO_ROOT, "templates");

const AGENT_SKILL_DIRS = {
  antigravity: [".agents/skills"],
  codex: [".agents/skills", ".codex/skills"],
  claude: [".claude/skills"],
};

const GLOBAL_AGENT_SKILL_DIRS = {
  antigravity: [".gemini/config/skills"],
  codex: [".codex/skills"],
  claude: [".claude/skills"],
};

const ANTI_TAILGATING_PATTERNS = [
  { label: "pending commit", regex: /\bpending\s+commit\b/i },
  { label: "not yet committed/reviewed", regex: /\bnot\s+yet\s+(?:committed|reviewed)\b/i },
  { label: "uncommitted changes", regex: /\buncommitted\s+changes?\b/i },
  { label: "awaiting review/commit", regex: /\bawaiting\s+(?:review|commit)\b/i },
  { label: "本轮尚未复核", regex: /本轮尚未复核/ },
  { label: "尚未复核", regex: /尚未复核/ },
  { label: "待提交", regex: /待提交/ },
  { label: "本轮未提交", regex: /本轮未提交/ },
];

function printUsage() {
  console.log(`Triad Protocol CLI (zero-dependency)

Usage:
  node scripts/triad.mjs <command> [options]

Commands:
  init          Scaffold .triad/ handoff files and out-of-repo <reports_dir>
                Options:
                  --target <dir>        Target workspace directory (default: .)
                  --project <name>      Project scope name (default: target folder name)
                  --reports-dir <dir>   External append-only report box path
                                        (default: ../<project>-reports-box)
                  --force               Overwrite existing .triad/ files

  sync          Sync Triad skills into Antigravity, Codex, and Claude Code directories
                Options:
                  --target <dir>        Target workspace directory (default: .)
                  --global              Sync to user-global agent skill directories under home:
                                        ~/.gemini/config/skills, ~/.codex/skills, ~/.claude/skills
                  --agents <list>       Comma-separated: antigravity,codex,claude
                                        (default: antigravity,codex,claude)

  validate      Verify integrity of .triad/ state files and/or append-only reports
                Options:
                  --state-dir <dir>     Path to .triad/ directory (incl. anti-tailgating warnings)
                  --report <file>       Path to a report markdown file (line-1 Session: for non-blind)
                  --blind               Validate --report using Strict Blind Review rules
                                        (accepts APPROVED | ACCEPTED_WITH_FOLLOW_UP | CHANGES_REQUESTED | BLOCKED)
                  --strict              Fail on unreplaced <placeholder> markers

  privacy-scan  Scan a directory for accidental local paths, emails, or secret patterns
                Options:
                  --dir <path>          Directory to scan (default: .)
`);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const next = rest[i + 1];
    if (!next || next.startsWith("--")) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i += 1;
    }
  }
  return { command, flags };
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function runInit(flags) {
  const targetDir = path.resolve(flags.target || ".");
  const projectName = flags.project || path.basename(targetDir) || "project";
  const reportsDirRaw = flags["reports-dir"] || path.resolve(targetDir, "..", `${projectName}-reports-box`);
  const reportsDir = path.resolve(reportsDirRaw);
  const stateDir = path.join(targetDir, ".triad");
  const force = Boolean(flags.force);

  fs.mkdirSync(stateDir, { recursive: true });
  fs.mkdirSync(reportsDir, { recursive: true });

  const relWorkspace = "<workspace>";
  const displayReports = path.relative(targetDir, reportsDir).startsWith("..")
    ? toPosix(path.relative(targetDir, reportsDir))
    : "<reports_dir>";

  const replacements = {
    "{{PROJECT}}": projectName,
    "{{WORKSPACE}}": relWorkspace,
    "{{REPORTS_DIR}}": displayReports,
    "{{DATE}}": todayISO(),
  };

  const templateFiles = ["WORKFLOW_SPEC.md", "LEDGER.md", "ACTIVE_THREADS.md", "HANDOFF.md"];
  const created = [];
  const skipped = [];

  for (const fileName of templateFiles) {
    const src = path.join(TEMPLATES_SRC, fileName);
    const dest = path.join(stateDir, fileName);
    if (fs.existsSync(dest) && !force) {
      skipped.push(dest);
      continue;
    }
    let content = fs.readFileSync(src, "utf8");
    for (const [token, value] of Object.entries(replacements)) {
      content = content.split(token).join(value);
    }
    fs.writeFileSync(dest, content, "utf8");
    created.push(dest);
  }

  const boxReadme = path.join(reportsDir, "README.txt");
  if (!fs.existsSync(boxReadme)) {
    fs.writeFileSync(
      boxReadme,
      [
        "Triad Protocol — External Append-Only Report Box",
        "================================================",
        "- Store implementation, planning, and independent/blind review reports here.",
        "- Never overwrite or delete an existing report; append a new sequential file instead.",
        "- Naming: YYYY-MM-DD_<seq>_<agent>_<slug>.md",
        "- Agents MUST read files here by explicit path only (do not scan or glob by default).",
        "",
      ].join("\n"),
      "utf8",
    );
  }

  console.log(`[triad init] Project: ${projectName}`);
  console.log(`[triad init] State dir: ${stateDir}`);
  console.log(`[triad init] Report box: ${reportsDir}`);
  for (const f of created) console.log(`  + created  ${f}`);
  for (const f of skipped) console.log(`  = skipped  ${f} (use --force to overwrite)`);
}

function runSync(flags) {
  const isGlobal = Boolean(flags.global);
  if (isGlobal && flags.target) {
    console.error("[triad sync] ERROR: Cannot combine --global with --target.");
    process.exit(1);
  }

  const baseDir = isGlobal
    ? path.resolve(flags.home || process.env.TRIAD_HOME || os.homedir())
    : path.resolve(flags.target || ".");
  const dirMap = isGlobal ? GLOBAL_AGENT_SKILL_DIRS : AGENT_SKILL_DIRS;

  const agents = String(flags.agents || "antigravity,codex,claude")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const skillDirs = fs
    .readdirSync(SKILLS_SRC, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(SKILLS_SRC, entry.name, "SKILL.md")))
    .map((entry) => entry.name);

  if (skillDirs.length === 0) {
    console.error(`[triad sync] ERROR: No skills found under ${SKILLS_SRC}`);
    process.exit(1);
  }

  const destRelDirs = new Set();
  for (const agent of agents) {
    const dirs = dirMap[agent];
    if (!dirs) {
      console.error(`[triad sync] ERROR: Unknown agent "${agent}". Expected: antigravity, codex, claude`);
      process.exit(1);
    }
    for (const d of dirs) destRelDirs.add(d);
  }

  const modeLabel = isGlobal ? "global" : "workspace";
  console.log(`[triad sync] Syncing ${skillDirs.length} skill(s) (${modeLabel} -> ${baseDir})`);
  for (const relDir of destRelDirs) {
    const absDestRoot = path.join(baseDir, relDir);
    fs.mkdirSync(absDestRoot, { recursive: true });
    for (const skill of skillDirs) {
      const src = path.join(SKILLS_SRC, skill);
      const dest = path.join(absDestRoot, skill);
      fs.cpSync(src, dest, { recursive: true, force: true });
      console.log(`  + synced ${skill} -> ${toPosix(path.join(relDir, skill))}`);
    }
  }
}

function validateStateDir(stateDir, strict) {
  const errors = [];
  const warnings = [];
  const requiredFiles = {
    "WORKFLOW_SPEC.md": ["## 1. Paths & Isolation", "## 2. Canonical Commands", "## 5. Git Commit Policy"],
    "LEDGER.md": ["## 1. Milestone Progress", "## 2. Active Action Queue", "## 3. Epistemic Snapshot"],
    "ACTIVE_THREADS.md": ["Thread ID", "Session Health"],
    "HANDOFF.md": ["## 1. Objective", "## 2. Authorized Write Scope", "## 4. Verification Contract"],
  };

  for (const [fileName, requiredMarkers] of Object.entries(requiredFiles)) {
    const fullPath = path.join(stateDir, fileName);
    if (!fs.existsSync(fullPath)) {
      errors.push(`Missing required state file: ${fullPath}`);
      continue;
    }
    const text = fs.readFileSync(fullPath, "utf8");
    for (const marker of requiredMarkers) {
      if (!text.includes(marker)) {
        errors.push(`${fileName}: missing required section/marker "${marker}"`);
      }
    }
    if (strict && /<(?:TASK-ID|replace-with-[^>]+)>/.test(text)) {
      errors.push(`${fileName}: contains unreplaced template placeholder`);
    } else if (/<(?:TASK-ID|replace-with-[^>]+)>/.test(text)) {
      warnings.push(`${fileName}: contains template placeholder (expected before first real task)`);
    }

    // Anti-tailgating scan: warn on self-referential status phrases that go stale on commit
    const lines = text.split(/\r?\n/);
    let inFence = false;
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      for (const rule of ANTI_TAILGATING_PATTERNS) {
        if (rule.regex.test(line)) {
          warnings.push(
            `${fileName}:L${i + 1}: anti-tailgating reminder ("${rule.label}") — rely on live git status/log instead of stale self-referential status in repo Markdown`,
          );
          break;
        }
      }
    }
  }

  return { errors, warnings };
}

function validateReportFile(reportPath, isBlind, strict) {
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(reportPath)) {
    return { errors: [`Report file not found: ${reportPath}`], warnings };
  }

  const baseName = path.basename(reportPath);
  if (!/^\d{4}-\d{2}-\d{2}_\d{2}_[a-z0-9-]+_[a-z0-9-]+\.md$/.test(baseName)) {
    warnings.push(
      `Filename "${baseName}" does not match recommended pattern YYYY-MM-DD_<seq>_<agent>_<slug>.md`,
    );
  }

  const text = fs.readFileSync(reportPath, "utf8");
  const firstLine = text.replace(/^\uFEFF/, "").split(/\r?\n/)[0] || "";
  const requiredTags = ["FACT (Measured)", "PARAPHRASE (Reported)", "UNKNOWN"];
  for (const tag of requiredTags) {
    if (!text.includes(tag)) {
      errors.push(`${baseName}: missing epistemic section "${tag}"`);
    }
  }

  const hasSessionHealth = /^##\s+Session Health\b/m.test(text);
  const hasBlindDecl = /^##\s+Blind Isolation Declaration\b/m.test(text);

  if (isBlind) {
    if (!hasBlindDecl) {
      errors.push(`${baseName}: blind review report missing "## Blind Isolation Declaration"`);
    }
    if (hasSessionHealth) {
      errors.push(`${baseName}: strict blind review report MUST omit "## Session Health"`);
    }
    if (!/\b(APPROVED|ACCEPTED_WITH_FOLLOW_UP|CHANGES_REQUESTED|BLOCKED)\b/.test(text)) {
      errors.push(
        `${baseName}: blind review report missing explicit Verdict (APPROVED | ACCEPTED_WITH_FOLLOW_UP | CHANGES_REQUESTED | BLOCKED)`,
      );
    }
  } else {
    if (!/^Session:\s+\S+/.test(firstLine)) {
      errors.push(`${baseName}: non-blind report line 1 MUST start with "Session: <thread-name>"`);
    }
    if (!hasSessionHealth) {
      errors.push(`${baseName}: non-blind report missing required "## Session Health" footer`);
    }
    if (hasSessionHealth && !/\b(GREEN|YELLOW|RED)\b/.test(text)) {
      errors.push(`${baseName}: Session Health block missing status (GREEN | YELLOW | RED)`);
    }
  }

  if (strict && /<(?:TASK-ID|Short Title|exact command)>/.test(text)) {
    errors.push(`${baseName}: contains unreplaced template placeholders`);
  }

  return { errors, warnings };
}

function runValidate(flags) {
  if (!flags["state-dir"] && !flags.report) {
    console.error("[triad validate] ERROR: Provide --state-dir <dir> and/or --report <file>");
    process.exit(1);
  }

  const strict = Boolean(flags.strict);
  const isBlind = Boolean(flags.blind);
  const allErrors = [];
  const allWarnings = [];

  if (flags["state-dir"]) {
    const dir = path.resolve(flags["state-dir"]);
    const res = validateStateDir(dir, strict);
    allErrors.push(...res.errors);
    allWarnings.push(...res.warnings);
  }

  if (flags.report) {
    const file = path.resolve(flags.report);
    const res = validateReportFile(file, isBlind, strict);
    allErrors.push(...res.errors);
    allWarnings.push(...res.warnings);
  }

  for (const w of allWarnings) console.log(`  [WARN] ${w}`);
  for (const e of allErrors) console.error(`  [FAIL] ${e}`);

  if (allErrors.length > 0) {
    console.error(`[triad validate] FAILED with ${allErrors.length} error(s).`);
    process.exit(1);
  }
  console.log(`[triad validate] PASSED (${allWarnings.length} warning(s)).`);
}

function collectFiles(rootDir, results = []) {
  const skipDirs = new Set([".git", "node_modules", ".agents", ".claude", ".codex"]);
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) {
        collectFiles(full, results);
      }
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function runPrivacyScan(flags) {
  const targetDir = path.resolve(flags.dir || ".");
  const files = collectFiles(targetDir);

  const rules = [
    {
      name: "Windows local absolute path",
      regex: new RegExp("[A-Za-z]:\\\\(?:Users|Documents|Desktop|Work|Research|OpenSource)\\\\[^\\s\"'`)]+", "i"),
    },
    {
      name: "POSIX home directory path",
      regex: new RegExp("(?:^|[\\s(\"'`])/(?:Users|home)/[A-Za-z0-9._-]+/", "m"),
    },
    {
      name: "Private key block",
      regex: new RegExp("-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE " + "KEY-----"),
    },
    {
      name: "GitHub token pattern",
      regex: new RegExp("\\b(?:gh" + "p_|gh" + "o_|github_pat_)[A-Za-z0-9_]{20,}\\b"),
    },
    {
      name: "API secret key pattern",
      regex: new RegExp("\\b(?:sk" + "-[A-Za-z0-9]{20,}|AI" + "za[0-9A-Za-z_-]{30,})\\b"),
    },
    {
      name: "Email address (non-example)",
      regex: /\b[A-Za-z0-9._%+-]+@(?!example\.com\b|users\.noreply\.github\.com\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/,
    },
  ];

  const findings = [];
  for (const file of files) {
    const rel = toPosix(path.relative(targetDir, file));
    const buf = fs.readFileSync(file);
    if (buf.includes(0)) continue; // skip binary files
    const lines = buf.toString("utf8").split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      for (const rule of rules) {
        if (rule.regex.test(line)) {
          findings.push({ file: rel, line: idx + 1, rule: rule.name, preview: line.trim().slice(0, 100) });
        }
      }
    }
  }

  console.log(`[triad privacy-scan] Scanned ${files.length} file(s) under ${targetDir}`);
  if (findings.length === 0) {
    console.log("[triad privacy-scan] CLEAN — 0 potential privacy/path/secret leaks detected.");
    return;
  }

  for (const f of findings) {
    console.error(`  [LEAK] ${f.file}:${f.line} (${f.rule}) -> ${f.preview}`);
  }
  console.error(`[triad privacy-scan] FAILED with ${findings.length} finding(s).`);
  process.exit(1);
}

const { command, flags } = parseArgs(process.argv.slice(2));

switch (command) {
  case "init":
    runInit(flags);
    break;
  case "sync":
    runSync(flags);
    break;
  case "validate":
    runValidate(flags);
    break;
  case "privacy-scan":
    runPrivacyScan(flags);
    break;
  case "--help":
  case "-h":
  case undefined:
    printUsage();
    break;
  default:
    console.error(`Unknown command: ${command}\n`);
    printUsage();
    process.exit(1);
}
