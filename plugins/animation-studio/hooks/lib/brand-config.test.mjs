// hooks/lib/brand-config.test.mjs
// Unit tests for brand motion config discovery and the compact rules block.
// Run from the plugin root: node --test hooks/*.test.mjs hooks/lib/*.test.mjs

import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { brandMotionRules, findBrandConfig } from "./brand-config.mjs";

describe("findBrandConfig", () => {
  let root;

  before(() => {
    root = mkdtempSync(join(tmpdir(), "as-brand-config-"));
  });

  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  // Writes <dir>/.claude/animation-studio.local.md and returns its path.
  function writeConfig(dir) {
    const configPath = join(dir, ".claude", "animation-studio.local.md");
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(configPath, "---\nname: Fixture Motion\n---\n");
    return configPath;
  }

  function makeDir(...parts) {
    const dir = join(root, ...parts);
    mkdirSync(dir, { recursive: true });
    return dir;
  }

  test("returns the config held by the start directory itself", () => {
    const project = makeDir("self");
    const expected = writeConfig(project);
    assert.equal(findBrandConfig(project), expected);
  });

  test("finds a config held by an ancestor directory", () => {
    const expected = writeConfig(makeDir("ancestor"));
    const deep = makeDir("ancestor", "packages", "web", "src");
    assert.equal(findBrandConfig(deep), expected);
  });

  test("the nearest config wins over one further up", () => {
    writeConfig(makeDir("nearest"));
    const expected = writeConfig(makeDir("nearest", "apps", "site"));
    const deep = makeDir("nearest", "apps", "site", "src", "components");
    assert.equal(findBrandConfig(deep), expected);
  });

  test("returns null when no directory up to the filesystem root holds one", () => {
    const bare = makeDir("none", "a", "b");
    assert.equal(findBrandConfig(bare), null);
  });
});

describe("brandMotionRules", () => {
  const PATH = "/work/app/.claude/animation-studio.local.md";
  const heading = (title) =>
    `${title} (full file: ${PATH}, read it for colors, type and radii):`;

  test("renders one line per motion rule, in a fixed order", () => {
    const content = [
      "---",
      "name: Fixture Motion",
      "celebration: Nothing. The result speaks.",
      'haptics: "Confirmations only; never #decorative"   # web: none',
      "speed:",
      '  enter: "180ms"      # reveal',
      "  exit: 120ms",
      "  transition: 150ms   # hover",
      "  complex: 240ms      # multi-element",
      "easing:",
      "  enter: cubic-bezier(0.22, 1, 0.36, 1)   # the one curve",
      "  spring: { stiffness: 0, damping: 0 }    # no springs",
      "reduced_motion: required   # opacity-only fallback",
      "colors:",
      '  accent: "#6F94B0"   # steel blue',
      "---",
      "",
      "Body prose.",
    ].join("\n");
    assert.equal(
      brandMotionRules(content, PATH),
      [
        heading("Fixture Motion rules"),
        "- easing: cubic-bezier(0.22, 1, 0.36, 1)",
        "- spring: { stiffness: 0, damping: 0 } # no springs",
        "- speed: enter 180ms · exit 120ms · transition 150ms · complex 240ms",
        "- reduced motion: required # opacity-only fallback",
        "- haptics: Confirmations only; never #decorative",
        "- celebration: Nothing. The result speaks.",
      ].join("\n")
    );
  });

  test("skips missing keys and titles the block generically without a name", () => {
    const content = "---\nversion: 1\nspeed:\n  exit: 120ms\n---\n";
    assert.equal(
      brandMotionRules(content, PATH),
      `${heading("Brand motion rules")}\n- speed: exit 120ms`
    );
  });

  test("truncates haptics and celebration to 160 characters with an ellipsis", () => {
    const content = `---\nhaptics: ${"h".repeat(300)}\ncelebration: '${"c".repeat(170)}'\n---\n`;
    assert.equal(
      brandMotionRules(content, PATH),
      [
        heading("Brand motion rules"),
        `- haptics: ${"h".repeat(159)}…`,
        `- celebration: ${"c".repeat(159)}…`,
      ].join("\n")
    );
  });

  test("folds a block-scalar value onto one line", () => {
    const content = "---\ncelebration: >\n  Nothing loud.\n  The result speaks.\nhaptics: none\n---\n";
    assert.equal(
      brandMotionRules(content, PATH),
      [
        heading("Brand motion rules"),
        "- haptics: none",
        "- celebration: Nothing loud. The result speaks.",
      ].join("\n")
    );
  });

  test("with no rule keys, falls back to the first 1,200 bytes of the frontmatter", () => {
    const swatches = Array.from({ length: 60 }, (_, i) => `swatch_${i}: "#${String(i).padStart(6, "0")}"`);
    const frontmatter = ["---", "name: Plain", ...swatches, "---"].join("\n");
    assert.equal(
      brandMotionRules(`${frontmatter}\n\nBody.\n`, PATH),
      `${heading("Plain rules")}\n${frontmatter.slice(0, 1200)}`
    );
  });

  test("the 1,200-byte fallback never splits a multi-byte character", () => {
    // 19 ASCII bytes, then 3-byte dashes: 393 whole dashes fit (1,198 bytes).
    const content = `---\nname: N\nnote:  ${"—".repeat(600)}\n---\n`;
    assert.equal(
      brandMotionRules(content, PATH),
      `${heading("N rules")}\n---\nname: N\nnote:  ${"—".repeat(393)}`
    );
  });

  test("a config with no frontmatter falls back to its first 1,200 bytes", () => {
    assert.equal(
      brandMotionRules("a".repeat(2000), PATH),
      `${heading("Brand motion rules")}\n${"a".repeat(1200)}`
    );
  });

  test("odd YAML never throws", () => {
    const odd = [
      "---",
      "\tspeed: tabbed",
      "- list: item",
      "easing",
      "  enter",
      "haptics: 'unterminated",
      ": no key",
      "celebration:",
      "   - a",
      "---",
    ].join("\n");
    assert.equal(typeof brandMotionRules(odd, PATH), "string");
  });
});
