// hooks/lib/brand-config.mjs
// Locates a project's brand motion config (.claude/animation-studio.local.md),
// condenses it into a compact block of motion rules, and builds the one-line
// pointer hooks add when no config exists.

import { statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * Walk from startDir up to the filesystem root. The first
 * `.claude/animation-studio.local.md` found wins, so a package inside a
 * monorepo can override the config at the repo root.
 * Returns the config's absolute path, or null when no directory holds one.
 */
export function findBrandConfig(startDir) {
  if (typeof startDir !== "string" || startDir === "") return null;

  let dir = resolve(startDir);
  for (;;) {
    const candidate = join(dir, ".claude", "animation-studio.local.md");
    if (isFile(candidate)) return candidate;

    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * The single line appended to injected context when no brand config exists:
 * a pointer to the setup flow, never the flow itself.
 */
export function brandSetupPointer(pluginRoot) {
  const flowPath = join(pluginRoot, "hooks", "brand-setup-flow.md");
  return (
    "[animation-studio] No brand motion config found for this project. " +
    `Before building animation, read ${flowPath} and run it with the user.`
  );
}

const RULES_FALLBACK_BYTES = 1200;
const RULE_TEXT_MAX_CHARS = 160;

/**
 * The compact brand block: a heading naming the config file, then one line
 * per motion rule found in its frontmatter (easing, spring, speed, reduced
 * motion, haptics, celebration). Missing keys are skipped. With none of them,
 * falls back to the first 1,200 bytes of the frontmatter, or of the file when
 * it has no frontmatter. Never throws on odd YAML.
 */
export function brandMotionRules(content, configPath) {
  const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/);
  const { top, children } = readFrontmatter(frontmatter ? frontmatter[1] : "");
  const title = top.name?.value ? `${top.name.value} rules` : "Brand motion rules";
  const heading = `${title} (full file: ${configPath}, read it for colors, type and radii):`;

  const easing = children.easing ?? {};
  const speed = children.speed ?? {};
  const lines = [];
  if (easing.enter?.value) lines.push(`- easing: ${easing.enter.value}`);
  if (easing.spring?.value) lines.push(`- spring: ${withComment(easing.spring)}`);
  const speeds = ["enter", "exit", "transition", "complex"]
    .filter((key) => speed[key]?.value)
    .map((key) => `${key} ${speed[key].value}`);
  if (speeds.length > 0) lines.push(`- speed: ${speeds.join(" · ")}`);
  if (top.reduced_motion?.value) lines.push(`- reduced motion: ${withComment(top.reduced_motion)}`);
  if (top.haptics?.value) lines.push(`- haptics: ${truncateChars(top.haptics.value)}`);
  if (top.celebration?.value) lines.push(`- celebration: ${truncateChars(top.celebration.value)}`);

  if (lines.length === 0) {
    lines.push(firstBytes(frontmatter ? frontmatter[0] : content, RULES_FALLBACK_BYTES));
  }
  return [heading, ...lines].join("\n");
}

/** The longest prefix of text that fits in maxBytes of UTF-8, never splitting a character. */
export function firstBytes(text, maxBytes) {
  const bytes = Buffer.from(text, "utf-8");
  if (bytes.length <= maxBytes) return text;
  let end = maxBytes;
  // Step back off UTF-8 continuation bytes (0b10xxxxxx) so no character splits.
  while (end > 0 && (bytes[end] & 0xc0) === 0x80) end--;
  return bytes.subarray(0, end).toString("utf-8");
}

// Line-based reader for the YAML subset brand configs use: top-level
// `key: value` lines plus one level of indented children (speed:, easing:).
// Values come back with quotes and `# comments` split off; block scalars
// (| or >) fold onto one line. Anything else is skipped, never thrown on.
function readFrontmatter(yaml) {
  const top = {};
  const children = {};
  let parent = null;
  let childIndent = null;
  let blockKey = null;

  for (const line of yaml.split(/\r?\n/)) {
    const text = line.trim();
    const indent = line.length - line.trimStart().length;

    if (blockKey !== null) {
      if (indent > 0 || text === "") {
        if (text) top[blockKey].value = `${top[blockKey].value} ${text}`.trim();
        continue;
      }
      blockKey = null;
    }
    if (text === "" || text.startsWith("#")) continue;

    const entry = text.match(/^([A-Za-z0-9_-]+)\s*:(?:\s+(.*))?$/);
    if (indent === 0) {
      parent = null;
      if (!entry) continue;
      const { value, comment } = splitComment(entry[2] ?? "");
      if (value === "") {
        parent = entry[1];
        childIndent = null;
      } else if (/^[|>][+-]?[0-9]?$/.test(value)) {
        top[entry[1]] = { value: "", comment };
        blockKey = entry[1];
      } else {
        top[entry[1]] = { value, comment };
      }
    } else if (parent !== null && entry) {
      childIndent ??= indent;
      if (indent !== childIndent) continue;
      children[parent] ??= {};
      children[parent][entry[1]] = splitComment(entry[2] ?? "");
    }
  }
  return { top, children };
}

// Splits a YAML value from its trailing `# comment`. A quote only opens a
// quoted value at the start, as in YAML ("it's" inside plain text is fine).
function splitComment(raw) {
  const text = raw.trim();
  if (text.startsWith("#")) return { value: "", comment: text.slice(1).trim() };

  const quote = text[0];
  if (quote === '"' || quote === "'") {
    for (let i = 1; i < text.length; i++) {
      if (quote === '"' && text[i] === "\\") {
        i++;
        continue;
      }
      if (text[i] !== quote) continue;
      if (quote === "'" && text[i + 1] === "'") {
        i++;
        continue;
      }
      return { value: text.slice(1, i), comment: commentAfter(text.slice(i + 1)) };
    }
    return { value: text, comment: "" }; // unterminated quote: keep as written
  }

  const hash = text.search(/\s#/);
  if (hash === -1) return { value: text, comment: "" };
  return { value: text.slice(0, hash).trim(), comment: commentAfter(text.slice(hash)) };
}

function commentAfter(rest) {
  const match = rest.match(/(?:^|\s)#\s*(.*)$/);
  return match ? match[1].trim() : "";
}

function withComment({ value, comment }) {
  return comment ? `${value} # ${comment}` : value;
}

function truncateChars(text) {
  const chars = Array.from(text);
  if (chars.length <= RULE_TEXT_MAX_CHARS) return text;
  return `${chars.slice(0, RULE_TEXT_MAX_CHARS - 1).join("").trimEnd()}…`;
}

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}
