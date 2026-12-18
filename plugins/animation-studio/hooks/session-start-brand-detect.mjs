// hooks/session-start-brand-detect.mjs
// SessionStart hook: looks for a brand motion config in the session cwd or
// any ancestor directory. If one exists, writes the session state file so
// PreToolUse can inject it later. Never injects context itself: when no
// config exists, PreToolUse / UserPromptSubmit add a one-line setup pointer,
// and only once animation work actually shows up.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { findBrandConfig } from "./lib/brand-config.mjs";

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf-8"));
  } catch {
    process.stdout.write("{}");
    return;
  }

  const sessionId = input.session_id || "";
  const cwd = input.cwd || process.cwd();

  const brandConfigPath = findBrandConfig(cwd);
  if (brandConfigPath && sessionId) {
    // Write session state file so PreToolUse knows where the brand config is
    const stateDir = join("/tmp", `animation-studio-${hashString(sessionId)}`);
    mkdirSync(stateDir, { recursive: true });
    writeFileSync(join(stateDir, "brand-config-path.txt"), brandConfigPath, "utf-8");
  }

  process.stdout.write("{}");
}

function hashString(str) {
  return createHash("sha256").update(str).digest("hex").slice(0, 16);
}

main();
