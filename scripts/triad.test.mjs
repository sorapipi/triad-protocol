import test, { after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_PATH = path.join(__dirname, "triad.mjs");
const EXPECTED_SKILLS = ["triad-blind-review", "triad-handoff", "triad-protocol"];

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "triad-cli-test-"));

after(() => {
  fs.rmSync(tempRoot, { recursive: true, force: true });
});

function runCli(args, envOverrides = {}) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...envOverrides },
  });
}

test("init scaffolds .triad state files and external reports box idempotently", () => {
  const workspace = path.join(tempRoot, "init-workspace");
  const reportsDir = path.join(tempRoot, "init-reports-box");

  const first = runCli(["init", "--target", workspace, "--project", "alpha-sim", "--reports-dir", reportsDir]);
  assert.equal(first.status, 0, first.stderr);

  for (const name of ["WORKFLOW_SPEC.md", "LEDGER.md", "ACTIVE_THREADS.md", "HANDOFF.md"]) {
    const filePath = path.join(workspace, ".triad", name);
    assert.equal(fs.existsSync(filePath), true, `expected ${name} to exist`);
    const content = fs.readFileSync(filePath, "utf8");
    assert.match(content, /alpha-sim/);
  }
  assert.equal(fs.existsSync(path.join(reportsDir, "README.txt")), true);

  // Re-run without --force should skip existing files
  const second = runCli(["init", "--target", workspace, "--project", "alpha-sim", "--reports-dir", reportsDir]);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /skipped/);

  // Re-run with --force should overwrite
  const third = runCli(["init", "--target", workspace, "--project", "beta-sim", "--reports-dir", reportsDir, "--force"]);
  assert.equal(third.status, 0, third.stderr);
  assert.match(fs.readFileSync(path.join(workspace, ".triad", "LEDGER.md"), "utf8"), /beta-sim/);
});

test("sync --target installs skills into workspace directories and supports --agents filter", () => {
  const workspaceAll = path.join(tempRoot, "sync-target-all");
  const resAll = runCli(["sync", "--target", workspaceAll]);
  assert.equal(resAll.status, 0, resAll.stderr);

  for (const relDir of [".agents/skills", ".codex/skills", ".claude/skills"]) {
    for (const skill of EXPECTED_SKILLS) {
      assert.equal(
        fs.existsSync(path.join(workspaceAll, relDir, skill, "SKILL.md")),
        true,
        `missing ${relDir}/${skill}/SKILL.md`,
      );
    }
  }

  const workspaceClaudeOnly = path.join(tempRoot, "sync-target-claude");
  const resClaude = runCli(["sync", "--target", workspaceClaudeOnly, "--agents", "claude"]);
  assert.equal(resClaude.status, 0, resClaude.stderr);
  assert.equal(fs.existsSync(path.join(workspaceClaudeOnly, ".claude/skills/triad-protocol/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(workspaceClaudeOnly, ".agents")), false);
  assert.equal(fs.existsSync(path.join(workspaceClaudeOnly, ".codex")), false);
});

test("sync --global installs skills into simulated home directories and rejects --target conflict", () => {
  const fakeHome = path.join(tempRoot, "fake-home-all");
  const resAll = runCli(["sync", "--global"], { TRIAD_HOME: fakeHome });
  assert.equal(resAll.status, 0, resAll.stderr);

  for (const relDir of [".gemini/config/skills", ".codex/skills", ".claude/skills"]) {
    for (const skill of EXPECTED_SKILLS) {
      assert.equal(
        fs.existsSync(path.join(fakeHome, relDir, skill, "SKILL.md")),
        true,
        `missing global ${relDir}/${skill}/SKILL.md`,
      );
    }
  }

  const fakeHomeFiltered = path.join(tempRoot, "fake-home-filtered");
  const resFiltered = runCli(["sync", "--global", "--agents", "antigravity,claude"], {
    TRIAD_HOME: fakeHomeFiltered,
  });
  assert.equal(resFiltered.status, 0, resFiltered.stderr);
  assert.equal(fs.existsSync(path.join(fakeHomeFiltered, ".gemini/config/skills/triad-protocol/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(fakeHomeFiltered, ".claude/skills/triad-handoff/SKILL.md")), true);
  assert.equal(fs.existsSync(path.join(fakeHomeFiltered, ".codex")), false);

  const conflict = runCli(["sync", "--global", "--target", path.join(tempRoot, "nope")], {
    TRIAD_HOME: fakeHome,
  });
  assert.notEqual(conflict.status, 0);
  assert.match(conflict.stderr, /Cannot combine --global with --target/);
});

test("validate enforces line-1 Session: binding on non-blind reports", () => {
  const reportsDir = path.join(tempRoot, "validate-reports");
  fs.mkdirSync(reportsDir, { recursive: true });

  const validReport = path.join(reportsDir, "2026-01-15_01_codex_valid.md");
  fs.writeFileSync(
    validReport,
    [
      "Session: [T-102][Impl] demo-task",
      "",
      "# Report — Demo",
      "## 1. FACT (Measured)",
      "- Exit code 0",
      "## 2. PARAPHRASE (Reported)",
      "- None",
      "## 3. UNKNOWN",
      "- None",
      "## Session Health",
      "- Status: GREEN",
    ].join("\n"),
    "utf8",
  );
  const passRes = runCli(["validate", "--report", validReport, "--strict"]);
  assert.equal(passRes.status, 0, passRes.stderr);

  const missingSessionReport = path.join(reportsDir, "2026-01-15_02_codex_missing-session.md");
  fs.writeFileSync(
    missingSessionReport,
    [
      "# Report — Missing Line-1 Session",
      "## 1. FACT (Measured)",
      "- Exit code 0",
      "## 2. PARAPHRASE (Reported)",
      "- None",
      "## 3. UNKNOWN",
      "- None",
      "## Session Health",
      "- Status: GREEN",
    ].join("\n"),
    "utf8",
  );
  const failRes = runCli(["validate", "--report", missingSessionReport]);
  assert.notEqual(failRes.status, 0);
  assert.match(failRes.stderr, /line 1 MUST start with "Session: <thread-name>"/);
});

test("validate --blind supports ACCEPTED_WITH_FOLLOW_UP and forbids Session Health", () => {
  const reportsDir = path.join(tempRoot, "validate-blind");
  fs.mkdirSync(reportsDir, { recursive: true });

  const followUpReport = path.join(reportsDir, "2026-01-15_03_claude_followup.md");
  fs.writeFileSync(
    followUpReport,
    [
      "# Review Report — Demo",
      "- Verdict: `ACCEPTED_WITH_FOLLOW_UP`",
      "## Blind Isolation Declaration",
      "- Implemented: NO",
      "## 1. FACT (Measured)",
      "- All tests passed",
      "## 2. PARAPHRASE (Reported)",
      "- None",
      "## 3. UNKNOWN",
      "- None",
    ].join("\n"),
    "utf8",
  );
  const passRes = runCli(["validate", "--report", followUpReport, "--blind", "--strict"]);
  assert.equal(passRes.status, 0, passRes.stderr);

  const leakingHealthReport = path.join(reportsDir, "2026-01-15_04_claude_bad-health.md");
  fs.writeFileSync(
    leakingHealthReport,
    [
      "# Review Report — Bad Blind",
      "- Verdict: `APPROVED`",
      "## Blind Isolation Declaration",
      "- Implemented: NO",
      "## 1. FACT (Measured)",
      "- OK",
      "## 2. PARAPHRASE (Reported)",
      "- None",
      "## 3. UNKNOWN",
      "- None",
      "## Session Health",
      "- Status: GREEN",
    ].join("\n"),
    "utf8",
  );
  const failRes = runCli(["validate", "--report", leakingHealthReport, "--blind"]);
  assert.notEqual(failRes.status, 0);
  assert.match(failRes.stderr, /MUST omit "## Session Health"/);
});

test("validate --state-dir emits [WARN] on anti-tailgating phrases without failing normal docs", () => {
  const workspace = path.join(tempRoot, "tailgate-workspace");
  const reportsDir = path.join(tempRoot, "tailgate-reports");
  const initRes = runCli(["init", "--target", workspace, "--project", "tg-demo", "--reports-dir", reportsDir]);
  assert.equal(initRes.status, 0, initRes.stderr);

  // Freshly initialized state should not emit anti-tailgating warnings
  const cleanRes = runCli(["validate", "--state-dir", path.join(workspace, ".triad")]);
  assert.equal(cleanRes.status, 0, cleanRes.stderr);
  assert.doesNotMatch(cleanRes.stdout, /anti-tailgating/);

  // Inject self-referential stale status into LEDGER.md
  const ledgerPath = path.join(workspace, ".triad", "LEDGER.md");
  fs.appendFileSync(ledgerPath, "\n- Status note: 本轮尚未复核，待提交 (pending commit).\n", "utf8");

  const warnRes = runCli(["validate", "--state-dir", path.join(workspace, ".triad")]);
  assert.equal(warnRes.status, 0, warnRes.stderr);
  assert.match(warnRes.stdout, /\[WARN\] LEDGER\.md:L\d+: anti-tailgating reminder/);
});

test("privacy-scan passes on clean directories and fails on leaked local paths or emails", () => {
  const cleanDir = path.join(tempRoot, "privacy-clean");
  fs.mkdirSync(cleanDir, { recursive: true });
  fs.writeFileSync(path.join(cleanDir, "notes.md"), "Clean generic note using <workspace> and user@example.com\n", "utf8");

  const cleanRes = runCli(["privacy-scan", "--dir", cleanDir]);
  assert.equal(cleanRes.status, 0, cleanRes.stderr);
  assert.match(cleanRes.stdout, /CLEAN/);

  const leakyDir = path.join(tempRoot, "privacy-leaky");
  fs.mkdirSync(leakyDir, { recursive: true });
  const fakeWinPath = "C:" + "\\Users\\sampleuser\\private\\notes.txt";
  const fakeEmail = "engineer" + "@acme-corp.org";
  fs.writeFileSync(path.join(leakyDir, "leak.md"), `Path: ${fakeWinPath}\nContact: ${fakeEmail}\n`, "utf8");

  const leakyRes = runCli(["privacy-scan", "--dir", leakyDir]);
  assert.notEqual(leakyRes.status, 0);
  assert.match(leakyRes.stderr, /Windows local absolute path/);
  assert.match(leakyRes.stderr, /Email address/);
});
