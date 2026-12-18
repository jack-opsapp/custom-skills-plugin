// hooks/pretooluse-skill-inject.mjs
// PreToolUse hook: when an Edit/Write touches animation code (skill path or
// import patterns), tells Claude which animation-studio skills to load, in one
// short notice. It never injects skill bodies: large hook output reaches
// Claude only as a 2 KB preview. Each skill is named once per session scope.
// The first time per scope, the notice also carries the project's brand
// motion rules (session state, else the nearest ancestor
// .claude/animation-studio.local.md), or a one-line setup pointer when there
// is no brand config. The notice never exceeds 2,000 bytes.

import {
  readFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  openSync,
  closeSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import {
  loadSkillMap,
  getMetadata,
  matchesPathPatterns,
  matchesImportPatterns,
} from "./lib/frontmatter.mjs";
import {
  findBrandConfig,
  brandSetupPointer,
  brandMotionRules,
  firstBytes,
} from "./lib/brand-config.mjs";

const PLUGIN_ROOT = resolve(import.meta.dirname, "..");
const MAX_SKILLS = 3;
const NOTICE_MAX_BYTES = 2000;

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf-8"));
  } catch {
    process.stdout.write("{}");
    return;
  }

  const toolName = input.tool_name || "";
  const toolInput = input.tool_input || {};
  const sessionId = input.session_id || "";
  const agentId = input.agent_id || "main";
  const cwd = input.cwd || process.cwd();
  const isCursor =
    "conversation_id" in input || "cursor_version" in input;

  // Extract file path and content from tool input
  const filePath = toolInput.file_path || "";
  let content = "";
  if (toolName === "Write") {
    content = toolInput.content || "";
  } else if (toolName === "Edit") {
    content =
      (toolInput.old_string || "") + "\n" + (toolInput.new_string || "");
  }

  if (!filePath) {
    process.stdout.write("{}");
    return;
  }

  // Load skill map
  const skillMap = loadSkillMap(PLUGIN_ROOT);
  if (skillMap.size === 0) {
    process.stdout.write("{}");
    return;
  }

  // Match skills against file path and content
  const matched = [];
  for (const [name, skill] of skillMap) {
    const metadata = getMetadata(skill);
    const pathMatch = matchesPathPatterns(
      filePath,
      metadata.pathPatterns
    );
    const importMatch = matchesImportPatterns(
      content,
      metadata.importPatterns
    );

    if (pathMatch || importMatch) {
      matched.push({ name, priority: Number(metadata.priority) || 0 });
    }
  }

  if (matched.length === 0) {
    process.stdout.write("{}");
    return;
  }

  // Name up to MAX_SKILLS, highest priority first, not yet named in this scope
  matched.sort((a, b) => b.priority - a.priority);
  const scopeId = agentId || "main";
  const alreadyNamed = getNamedSkills(sessionId, scopeId);
  const toName = matched
    .filter((m) => !alreadyNamed.has(m.name))
    .slice(0, MAX_SKILLS)
    .filter((m) => claim(sessionId, join(`seen-skills-${scopeId}.d`, encodeURIComponent(m.name))));

  const lines = [];
  if (toName.length > 0) {
    const list = toName.map((m) => `\`animation-studio:${m.name}\``).join(", ");
    lines.push(
      `[animation-studio] Animation code detected in ${basename(filePath)}. ` +
        `Before writing it, load with the Skill tool: ${list}.`
    );
  }

  // Brand rules, or the setup pointer without a config: once per scope each
  const brandPath = getBrandConfigPath(sessionId, cwd);
  const flag = `${brandPath ? "brand-shown" : "pointer-shown"}-${scopeId}`;
  if (!hasFlag(sessionId, flag)) {
    const block = brandPath ? readBrandBlock(brandPath) : brandSetupPointer(PLUGIN_ROOT);
    if (block && claim(sessionId, flag)) lines.push(block);
  }

  if (lines.length === 0) {
    process.stdout.write("{}");
    return;
  }

  const additionalContext = capBytes(lines.join("\n"), NOTICE_MAX_BYTES);

  // Output
  const output = isCursor
    ? { additional_context: additionalContext, continue: true }
    : {
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          additionalContext,
        },
      };

  process.stdout.write(JSON.stringify(output));
}

// --- Session state helpers ---

function getSessionDir(sessionId) {
  if (!sessionId) return null;
  const hash = createHash("sha256")
    .update(sessionId)
    .digest("hex")
    .slice(0, 16);
  return join("/tmp", `animation-studio-${hash}`);
}

function getNamedSkills(sessionId, scopeId) {
  const set = new Set();
  const dir = getSessionDir(sessionId);
  if (!dir) return set;

  const claimDir = join(dir, `seen-skills-${scopeId}.d`);
  try {
    const entries = readdirSync(claimDir);
    for (const entry of entries) {
      set.add(decodeURIComponent(entry));
    }
  } catch {
    // No claims yet
  }

  return set;
}

// Atomically records relPath in the session dir (exclusive create). False only
// when it was already recorded; if state cannot be written at all, true, so
// the notice still goes out (just without dedup).
function claim(sessionId, relPath) {
  const dir = getSessionDir(sessionId);
  if (!dir) return true;

  const file = join(dir, relPath);
  try {
    mkdirSync(dirname(file), { recursive: true });
  } catch {
    // The state dir cannot be made (e.g. a file sits at its path, which mkdir
    // reports as EEXIST): state is unwritable, not already recorded.
    return true;
  }
  try {
    closeSync(openSync(file, "wx"));
    return true;
  } catch (error) {
    return error?.code !== "EEXIST";
  }
}

function hasFlag(sessionId, name) {
  const dir = getSessionDir(sessionId);
  return dir ? existsSync(join(dir, name)) : false;
}

// The brand rules block for the config at brandPath; null if unreadable.
function readBrandBlock(brandPath) {
  try {
    return brandMotionRules(readFileSync(brandPath, "utf-8"), brandPath);
  } catch {
    return null;
  }
}

// Hard cap: cut to maxBytes of UTF-8 (the "…" marker costs 3 bytes).
function capBytes(text, maxBytes) {
  if (Buffer.byteLength(text, "utf-8") <= maxBytes) return text;
  return `${firstBytes(text, maxBytes - 3)}…`;
}

function getBrandConfigPath(sessionId, cwd) {
  // First check session state file (set by SessionStart hook), as long as the
  // config it records still exists
  const dir = getSessionDir(sessionId);
  if (dir) {
    try {
      const recorded = readFileSync(join(dir, "brand-config-path.txt"), "utf-8").trim();
      if (recorded && existsSync(recorded)) return recorded;
    } catch {
      // No session state — fall through
    }
  }

  // Fallback: walk up from cwd to the nearest brand config
  return findBrandConfig(cwd);
}

main();
