// Shared by every hook: read the event, run tools, find this repo's tool commands.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const readEvent = () => JSON.parse(readFileSync(0, "utf8"));

export function git(root, ...args) {
  const result = spawnSync("git", ["-C", root, ...args], { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trimEnd() : "";
}

/** Repo root for the folder Claude is in, or "" outside a repo. */
export const repoRoot = (cwd) => git(cwd, "rev-parse", "--show-toplevel");

/** A command is [program, ...args]. Resolves to { ok, output }; a tool not installed yet is ok. */
export function run([program, ...args], cwd) {
  return new Promise((resolve) => {
    const child = spawn(program, args, { cwd, env: { ...process.env, NO_COLOR: "1" } });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", () => resolve({ ok: true, output: "" }));
    child.on("close", (code) => resolve({ ok: code === 0, output: output.trim() }));
  });
}

// Direct paths rather than `uv run` or `npx`: faster, and Windows cannot spawn .cmd files.
export const python = (root, tool) =>
  process.platform === "win32"
    ? join(root, "engine/.venv/Scripts", `${tool}.exe`)
    : join(root, "engine/.venv/bin", tool);

export function node(root, script) {
  const path = join(root, "ui/node_modules", script);
  return existsSync(path) ? [process.execPath, path] : ["tool-not-installed"];
}

/** Last lines only: failures belong in Claude's context, whole logs do not. */
export const tail = (text, lines = 30) => text.split(/\r?\n/).slice(-lines).join("\n");
