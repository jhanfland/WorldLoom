// PostToolUse: format the one file Claude just edited. Silent unless a problem needs Claude.
import { relative } from "node:path";
import { node, python, readEvent, repoRoot, run, tail } from "./repo.mjs";

/** Unused imports are left alone: Claude often adds an import one edit before using it. */
export function commandsFor(root, file) {
  const path = relative(root, file).replaceAll("\\", "/");
  if (/^engine\/.*\.pyi?$/.test(path)) {
    const ruff = python(root, "ruff");
    return [
      [ruff, "check", "--fix", "--quiet", "--ignore", "F401", file],
      [ruff, "format", "--quiet", file],
    ];
  }
  if (/^ui\/(?!src\/contracts\/).*\.(tsx?|css|json)$/.test(path)) {
    const biome = node(root, "@biomejs/biome/bin/biome");
    const skip = "--skip=correctness/noUnusedImports";
    return [[...biome, "check", "--write", "--no-errors-on-unmatched", skip, file]];
  }
  return [];
}

async function main() {
  const event = readEvent();
  const file = event.tool_input?.file_path;
  const root = repoRoot(event.cwd);
  if (!file || !root) return;

  const problems = [];
  for (const command of commandsFor(root, file)) {
    const { ok, output } = await run(command, file.startsWith(root) ? root : event.cwd);
    if (!ok) problems.push(tail(output));
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exitCode = 2; // PostToolUse: exit 2 shows stderr to Claude.
  }
}

if (import.meta.main) await main();
