import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { checkChanged } from "../hooks/check-changed.mjs";
import { commandsFor } from "../hooks/format-edited.mjs";
import { git } from "../hooks/repo.mjs";
import { summary } from "../hooks/restore-context.mjs";

const PASS = [process.execPath, "-e", ""];
const FAIL = [process.execPath, "-e", "console.log('boom'); process.exit(1)"];
const sides = (command) => ({ engine: { paths: ["engine"], commands: [command] } });

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "worldloom-hooks-"));
  mkdirSync(join(root, "engine"));
  writeFileSync(join(root, "engine/a.py"), "a = 1\n");
  git(root, "init", "-b", "7-add-cones");
  git(root, "add", "-A");
  git(root, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-m", "first");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));
const edit = (text) => writeFileSync(join(root, "engine/a.py"), text);

test("a clean checkout runs nothing", async () => {
  assert.equal(await checkChanged(root, sides(FAIL)), "");
});

test("a change that fails is reported", async () => {
  edit("a = 2\n");
  assert.match(await checkChanged(root, sides(FAIL)), /engine checks failed:\nboom/);
});

test("code that passed is not checked again until it changes", async () => {
  edit("a = 2\n");
  assert.equal(await checkChanged(root, sides(PASS)), "");
  assert.equal(await checkChanged(root, sides(FAIL)), "");
  edit("a = 3\n");
  assert.match(await checkChanged(root, sides(FAIL)), /boom/);
});

test("a failure is raised once more after a fix attempt, then never again", async () => {
  edit("a = 2\n");
  assert.match(await checkChanged(root, sides(FAIL)), /boom/);
  assert.match(await checkChanged(root, sides(FAIL), { final: true }), /boom/);
  assert.equal(await checkChanged(root, sides(FAIL)), "");
});

test("only source files get formatted, never generated types", () => {
  const count = (file) => commandsFor(root, join(root, file)).length;
  assert.equal(count("engine/src/worldloom/x.py"), 2);
  assert.equal(count("ui/src/App.tsx"), 1);
  assert.equal(count("ui/src/contracts/scene.schema.d.ts"), 0);
  assert.equal(count("README.md"), 0);
});

test("the summary names the branch and changed files", () => {
  edit("a = 2\n");
  assert.match(summary(root), /7-add-cones[\s\S]*first[\s\S]*engine\/a\.py/);
});

test("every hook stays quiet and succeeds outside a repo", () => {
  const outside = mkdtempSync(join(tmpdir(), "worldloom-outside-"));
  for (const hook of ["format-edited", "check-changed", "restore-context"]) {
    const { status, stdout, stderr } = spawnSync(
      process.execPath,
      [join(import.meta.dirname, `../hooks/${hook}.mjs`)],
      { input: JSON.stringify({ cwd: outside, tool_input: {} }), encoding: "utf8" },
    );
    assert.deepEqual({ status, stdout, stderr }, { status: 0, stdout: "", stderr: "" }, hook);
  }
  rmSync(outside, { recursive: true });
});
