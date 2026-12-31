// SessionStart after compaction: restate where the work stands, in a few lines.
import { git, readEvent, repoRoot } from "./repo.mjs";

const MAX_FILES = 15;

export function summary(root) {
  const files = git(root, "status", "--short").split("\n").filter(Boolean);
  const hidden = files.length - MAX_FILES;
  return [
    `Branch: ${git(root, "branch", "--show-current")} (a leading number is the GitHub issue)`,
    `Recent commits:\n${git(root, "log", "--oneline", "-3")}`,
    files.length ? `Uncommitted:\n${files.slice(0, MAX_FILES).join("\n")}` : "Nothing uncommitted.",
    hidden > 0 ? `...and ${hidden} more files` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

if (import.meta.main) {
  const root = repoRoot(readEvent().cwd);
  if (root) console.log(summary(root));
}
