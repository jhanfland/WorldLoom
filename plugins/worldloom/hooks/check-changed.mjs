// Stop: check the side of the repo that changed, and hand failures back to Claude once.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, node, python, readEvent, repoRoot, run, tail } from "./repo.mjs";

const sidesOf = (root) => ({
  engine: {
    paths: ["engine", "contracts"],
    commands: [
      [python(root, "ruff"), "check", "--quiet", "."],
      [python(root, "mypy"), "--no-error-summary"],
      [python(root, "pytest"), "-q", "--tb=short"],
    ],
  },
  ui: {
    paths: ["ui", "contracts"],
    commands: [
      [...node(root, "@biomejs/biome/bin/biome"), "check", "."],
      [...node(root, "typescript/bin/tsc")],
      [...node(root, "vitest/vitest.mjs"), "run"],
    ],
  },
});

/** Changes whenever any tracked or new file under these paths changes. */
export function fingerprint(root, paths) {
  const files = git(root, "ls-files", "-co", "--exclude-standard", "--deduplicate", "--", ...paths);
  const hash = createHash("sha256");
  for (const file of files.split("\n").filter(Boolean)) {
    const path = join(root, file);
    hash.update(file).update(existsSync(path) ? readFileSync(path) : "deleted");
  }
  return hash.digest("hex");
}

/**
 * Checks each side that changed since it was last checked. Both passing and reported states are
 * remembered, so unchanged code is never tested twice and one failure is never raised twice.
 */
export async function checkChanged(root, sides, { final = false } = {}) {
  const stateFile = join(git(root, "rev-parse", "--absolute-git-dir"), "worldloom-checked.json");
  const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : {};

  const reports = await Promise.all(
    Object.entries(sides).map(async ([name, { paths, commands }]) => {
      const now = fingerprint(root, paths);
      const clean = git(root, "status", "--porcelain", "--", ...paths) === "";
      if (state[name] === now || (!state[name] && clean)) {
        state[name] = now;
        return "";
      }
      const results = await Promise.all(commands.map((command) => run(command, join(root, name))));
      const failures = results.filter(({ ok }) => !ok).map(({ output }) => tail(output));
      // A first failure stays unrecorded, so the retry is checked even if nothing was edited.
      if (!failures.length || final) state[name] = now;
      return failures.length ? `${name} checks failed:\n${failures.join("\n\n")}` : "";
    }),
  );

  writeFileSync(stateFile, JSON.stringify(state));
  return reports.filter(Boolean).join("\n\n");
}

async function main() {
  const event = readEvent();
  const root = repoRoot(event.cwd);
  if (!root || !existsSync(join(root, "contracts/scene.schema.json"))) return;

  // stop_hook_active means Claude already had one chance to fix this. Tell the user, don't loop.
  const final = event.stop_hook_active === true;
  const report = await checkChanged(root, sidesOf(root), { final });
  if (!report) return;
  if (final) {
    console.log(JSON.stringify({ systemMessage: `Still failing after one fix attempt.\n${report}` }));
  } else {
    console.error(report);
    process.exitCode = 2; // Stop: exit 2 keeps Claude working, with stderr as the reason.
  }
}

if (import.meta.main) await main();
