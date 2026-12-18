// hooks/hooks.e2e.test.mjs
// End-to-end tests for the animation-studio hooks. Each test spawns the real
// hook script the way Claude Code does (JSON payload on stdin, JSON on
// stdout) inside throwaway project directories.
// Run from the plugin root: node --test hooks/*.test.mjs hooks/lib/*.test.mjs

import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const HOOKS_DIR = import.meta.dirname;
const PLUGIN_ROOT = resolve(HOOKS_DIR, "..");
const SESSION_START = join(HOOKS_DIR, "session-start-brand-detect.mjs");
const PRE_TOOL_USE = join(HOOKS_DIR, "pretooluse-skill-inject.mjs");
const USER_PROMPT = join(HOOKS_DIR, "userprompt-animation-detect.mjs");
const CONFIG_REL = join(".claude", "animation-studio.local.md");

const SETUP_POINTER =
  "[animation-studio] No brand motion config found for this project. " +
  `Before building animation, read ${PLUGIN_ROOT}/hooks/brand-setup-flow.md and run it with the user.`;

const BRAND_MARKER = "Fixture motion identity: crisp, 180ms, no bounce.";
const ANIMATION_PROMPT = "Add a subtle entrance animation to the job card";

const HERO_TSX = [
  'import { motion } from "framer-motion";',
  "",
  "export function Hero() {",
  "  return <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>OPS</motion.h1>;",
  "}",
  "",
].join("\n");

let sandbox;
const sessionIds = [];

before(() => {
  sandbox = mkdtempSync(join(tmpdir(), "as-hooks-e2e-"));
  // Precondition: no directory above the sandbox may hold a brand config, or
  // the "no config anywhere" cases would be testing this machine, not the hooks.
  for (let dir = sandbox; ; dir = dirname(dir)) {
    const stray = join(dir, CONFIG_REL);
    assert.equal(existsSync(stray), false, `stray brand config above the sandbox: ${stray}`);
    if (dirname(dir) === dir) break;
  }
});

after(() => {
  rmSync(sandbox, { recursive: true, force: true });
  for (const id of sessionIds) {
    rmSync(sessionStateDir(id), { recursive: true, force: true });
  }
});

// A fresh session id per test keeps per-session dedup state from leaking.
function newSessionId() {
  const id = `as-e2e-${randomUUID()}`;
  sessionIds.push(id);
  return id;
}

// The hooks keep per-session state in /tmp/animation-studio-<sha256 prefix>.
function sessionStateDir(sessionId) {
  const hash = createHash("sha256").update(sessionId).digest("hex").slice(0, 16);
  return join("/tmp", `animation-studio-${hash}`);
}

// Creates <sandbox>/<name>, optionally with a brand config at its root: the
// small default one (brandConfig: true) or the given configText.
function makeProject(name, { brandConfig = false, configText = null } = {}) {
  const dir = join(sandbox, name);
  mkdirSync(dir, { recursive: true });
  let configPath = null;
  if (brandConfig || configText !== null) {
    configPath = join(dir, CONFIG_REL);
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(configPath, configText ?? `---\nname: Fixture Motion\n---\n\n${BRAND_MARKER}\n`);
  }
  return { dir, configPath };
}

// The OPS brand preset that ships with the plugin.
const OPS_PRESET = join(PLUGIN_ROOT, "presets", "ops.md");

// Every brand rules block carries this in its heading line.
const RULES_HEADING_MARK = " rules (full file: ";

// A SwiftUI view that animates with the OPS curve.
const STATUS_PILL_SWIFT = [
  "import SwiftUI",
  "",
  "struct StatusPill: View {",
  "    @State private var isExpanded = false",
  "",
  "    var body: some View {",
  '        Text("ACTIVE")',
  "            .onTapGesture {",
  "                withAnimation(.opsCurve200) { isExpanded.toggle() }",
  "            }",
  "    }",
  "}",
  "",
].join("\n");

function rulesHeading(title, configPath) {
  return `${title} (full file: ${configPath}, read it for colors, type and radii):`;
}

function subdir(parent, ...parts) {
  const dir = join(parent, ...parts);
  mkdirSync(dir, { recursive: true });
  return dir;
}

// Runs a hook script with `payload` on stdin and returns its stdout.
function runHook(script, payload) {
  const result = spawnSync(process.execPath, [script], {
    input: JSON.stringify(payload),
    cwd: payload.cwd,
    encoding: "utf-8",
    timeout: 15_000,
  });
  assert.equal(result.error, undefined, `could not run ${script}: ${result.error}`);
  assert.equal(result.status, 0, `${script} exited ${result.status}\n${result.stderr}`);
  return result.stdout;
}

// Returns additionalContext from Claude Code-shaped hook output.
function contextOf(stdout, eventName) {
  const output = JSON.parse(stdout);
  assert.equal(
    output.hookSpecificOutput?.hookEventName,
    eventName,
    `expected ${eventName} context, got: ${stdout.slice(0, 300)}`
  );
  return output.hookSpecificOutput.additionalContext;
}

// Skills the notice's first line tells Claude to load; [] without that line.
function namedSkills(context) {
  const line = context.match(
    /^\[animation-studio\] Animation code detected in .+?\. Before writing it, load with the Skill tool: (.+)\.$/m
  );
  return line ? [...line[1].matchAll(/`animation-studio:([^`]+)`/g)].map((m) => m[1]) : [];
}

function countOf(haystack, needle) {
  return haystack.split(needle).length - 1;
}

// Skills named by a PreToolUse run; [] when the hook stayed silent.
function namedBy(stdout) {
  return stdout === "{}" ? [] : namedSkills(contextOf(stdout, "PreToolUse"));
}

// Skills named in a UserPromptSubmit suggestion; [] when the hook stayed silent.
function suggestedBy(stdout) {
  if (stdout === "{}") return [];
  const context = contextOf(stdout, "UserPromptSubmit");
  const list = context.match(/Relevant skills: (.+?)\. Use the Skill tool/);
  assert.ok(list, `no skill list in: ${context.slice(0, 300)}`);
  return [...list[1].matchAll(/`animation-studio:([^`]+)`/g)].map((m) => m[1]);
}

function sessionStart(sessionId, cwd) {
  return runHook(SESSION_START, {
    session_id: sessionId,
    cwd,
    hook_event_name: "SessionStart",
    source: "startup",
  });
}

function writeFile(sessionId, cwd, relPath, content) {
  return runHook(PRE_TOOL_USE, {
    session_id: sessionId,
    cwd,
    hook_event_name: "PreToolUse",
    tool_name: "Write",
    tool_input: { file_path: join(cwd, relPath), content },
  });
}

function editFile(sessionId, cwd, relPath, oldString, newString) {
  return runHook(PRE_TOOL_USE, {
    session_id: sessionId,
    cwd,
    hook_event_name: "PreToolUse",
    tool_name: "Edit",
    tool_input: { file_path: join(cwd, relPath), old_string: oldString, new_string: newString },
  });
}

function userPrompt(cwd, prompt) {
  return runHook(USER_PROMPT, {
    session_id: newSessionId(),
    cwd,
    hook_event_name: "UserPromptSubmit",
    prompt,
  });
}

describe("SessionStart", () => {
  test("stays silent and records nothing when no brand config exists anywhere", () => {
    const { dir } = makeProject("session-start-none");
    const sessionId = newSessionId();
    assert.equal(sessionStart(sessionId, dir), "{}");
    assert.equal(existsSync(join(sessionStateDir(sessionId), "brand-config-path.txt")), false);
  });

  test("stays silent for Cursor sessions without a brand config", () => {
    const { dir } = makeProject("session-start-cursor");
    const stdout = runHook(SESSION_START, {
      conversation_id: randomUUID(),
      cursor_version: "1.7.0",
      cwd: dir,
    });
    assert.equal(stdout, "{}");
  });

  test("records a brand config held by an ancestor of the session cwd", () => {
    const { dir, configPath } = makeProject("session-start-ancestor", { brandConfig: true });
    const cwd = subdir(dir, "packages", "web");
    const sessionId = newSessionId();
    assert.equal(sessionStart(sessionId, cwd), "{}");
    assert.equal(
      readFileSync(join(sessionStateDir(sessionId), "brand-config-path.txt"), "utf-8"),
      configPath
    );
  });
});

describe("PreToolUse: ordinary edits inject nothing", () => {
  test("a markdown note that mentions three, framer-motion, gsap and #3d3d3d", () => {
    const { dir } = makeProject("pre-notes");
    const note = [
      "# Site visit notes",
      "",
      "Met the owner with three workers on site. The crew wants the web app to feel",
      "faster, so we talked about moving from framer-motion and gsap to plain CSS.",
      "Railing colour is #3d3d3d; postprocessing of the photos can wait.",
      "",
    ].join("\n");
    assert.equal(writeFile(newSessionId(), dir, "notes.md", note), "{}");
  });

  test("React components with no animation imports (.tsx and .jsx)", () => {
    const { dir } = makeProject("pre-components");
    const files = {
      "src/components/JobRow.tsx":
        'import { formatMoney } from "@/lib/money";\n\n' +
        "export function JobRow({ total }: { total: number }) {\n" +
        "  return <td>{formatMoney(total)}</td>;\n}\n",
      "src/components/legacy/InvoiceTable.jsx":
        "export function InvoiceTable({ rows }) {\n  return <table>{rows.length}</table>;\n}\n",
    };
    for (const [relPath, content] of Object.entries(files)) {
      assert.equal(writeFile(newSessionId(), dir, relPath, content), "{}", relPath);
    }
  });

  test("a Swift edit with no animation identifiers", () => {
    const { dir } = makeProject("pre-swift");
    const stdout = editFile(
      newSessionId(),
      dir,
      "OPS/Views/JobDetailView.swift",
      "let total = lineItems.count",
      "let total = lineItems.reduce(0) { $0 + $1.quantity }"
    );
    assert.equal(stdout, "{}");
  });

  test("business files named for materials, lighting, environments, products, models or scenes", () => {
    const { dir } = makeProject("pre-business-names");
    const files = {
      "src/lib/deck/material-takeoff.ts": "export const takeoff = (boards: number) => boards * 1.1;\n",
      "src/lib/lighting-fixtures.ts": 'export const fixtures = ["pot light", "sconce"];\n',
      "src/config/environment.ts": "export const env = process.env.NODE_ENV;\n",
      "src/app/product-catalog/page.tsx": "export default function Page() {\n  return null;\n}\n",
      "src/models/JobCard.tsx": "export function JobCard() {\n  return null;\n}\n",
      "src/features/site-scene/SitePhotos.tsx": "export function SitePhotos() {\n  return null;\n}\n",
    };
    for (const [relPath, content] of Object.entries(files)) {
      assert.equal(writeFile(newSessionId(), dir, relPath, content), "{}", relPath);
    }
  });

  test("sales-pipeline code built on a Stage type", () => {
    const { dir } = makeProject("pre-pipeline");
    const content =
      'export type Stage = "lead" | "estimate" | "won";\n\n' +
      'export const firstStage: Stage = "lead";\n';
    assert.equal(writeFile(newSessionId(), dir, "src/lib/pipeline/stages.ts", content), "{}");
  });
});

describe("PreToolUse: animation code gets a compact notice", () => {
  test("a .tsx component importing framer-motion names web-animations, no skill text", () => {
    const { dir } = makeProject("pre-hero");
    const stdout = writeFile(newSessionId(), dir, "src/components/Hero.tsx", HERO_TSX);
    const context = contextOf(stdout, "PreToolUse");
    assert.ok(namedSkills(context).includes("web-animations"), context.slice(0, 300));
    assert.ok(context.startsWith("[animation-studio] Animation code detected in Hero.tsx."));
    assert.ok(Buffer.byteLength(context) <= 2000, `${Buffer.byteLength(context)} bytes`);
    const headings = context.split("\n").filter((line) => line.startsWith("## "));
    assert.deepEqual(headings, [], "skill body text must not be injected");
  });

  test("a Swift edit calling withAnimation names ios-animations", () => {
    const { dir } = makeProject("pre-swift-animation");
    const stdout = editFile(
      newSessionId(),
      dir,
      "OPS/Views/JobCardView.swift",
      "isExpanded.toggle()",
      "withAnimation(.easeOut(duration: 0.2)) { isExpanded.toggle() }"
    );
    assert.ok(namedSkills(contextOf(stdout, "PreToolUse")).includes("ios-animations"));
  });
});

describe("PreToolUse: brand config discovery and the setup pointer", () => {
  test("with no brand config anywhere, injection carries the one-line setup pointer", () => {
    const { dir } = makeProject("pre-pointer");
    const stdout = writeFile(newSessionId(), dir, "src/components/Hero.tsx", HERO_TSX);
    const context = contextOf(stdout, "PreToolUse");
    assert.equal(countOf(context, SETUP_POINTER), 1);
    assert.equal(context.split("\n")[1], SETUP_POINTER, "pointer goes right after the first line");
    assert.ok(existsSync(join(PLUGIN_ROOT, "hooks", "brand-setup-flow.md")));
    assert.ok(!context.includes("Brand Motion Setup Required"), "the setup flow must not be inlined");
  });

  test("a brand config held by an ancestor of cwd supplies the rules, with no pointer", () => {
    const { dir, configPath } = makeProject("pre-ancestor", { brandConfig: true });
    const cwd = subdir(dir, "apps", "web");
    const stdout = writeFile(newSessionId(), cwd, "src/components/Hero.tsx", HERO_TSX);
    const context = contextOf(stdout, "PreToolUse");
    assert.equal(context.split("\n")[1], rulesHeading("Fixture Motion rules", configPath));
    assert.ok(!context.includes("No brand motion config found"));
  });

  test("a session record pointing at a deleted config falls back to discovery", () => {
    const { dir, configPath } = makeProject("pre-stale-record", { brandConfig: true });
    const sessionId = newSessionId();
    assert.equal(sessionStart(sessionId, dir), "{}");
    rmSync(configPath);
    const context = contextOf(
      writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX),
      "PreToolUse"
    );
    assert.ok(!context.includes(RULES_HEADING_MARK), "no rules from a deleted config");
    assert.equal(countOf(context, SETUP_POINTER), 1);
  });

  test("Cursor sessions keep the Cursor output shape and get the pointer", () => {
    const { dir } = makeProject("pre-cursor");
    const stdout = runHook(PRE_TOOL_USE, {
      conversation_id: randomUUID(),
      cursor_version: "1.7.0",
      cwd: dir,
      tool_name: "Write",
      tool_input: { file_path: join(dir, "src/components/Hero.tsx"), content: HERO_TSX },
    });
    const output = JSON.parse(stdout);
    assert.deepEqual(Object.keys(output).sort(), ["additional_context", "continue"]);
    assert.equal(output.continue, true);
    assert.ok(namedSkills(output.additional_context).includes("web-animations"));
    assert.equal(countOf(output.additional_context, SETUP_POINTER), 1);
  });
});

describe("UserPromptSubmit", () => {
  const SUGGESTION_START = "[animation-studio] Animation-related work detected.";

  test("an animation prompt with no brand config anywhere gets the suggestion and the pointer", () => {
    const { dir } = makeProject("prompt-none");
    const context = contextOf(userPrompt(dir, ANIMATION_PROMPT), "UserPromptSubmit");
    assert.ok(context.startsWith(SUGGESTION_START));
    assert.equal(countOf(context, SETUP_POINTER), 1);
    assert.ok(context.split("\n").includes(SETUP_POINTER), "pointer must be a line of its own");
  });

  test("an animation prompt under a project with a brand config gets no pointer", () => {
    const { dir } = makeProject("prompt-ancestor", { brandConfig: true });
    const cwd = subdir(dir, "apps", "web");
    const context = contextOf(userPrompt(cwd, ANIMATION_PROMPT), "UserPromptSubmit");
    assert.ok(context.startsWith(SUGGESTION_START));
    assert.ok(!context.includes("No brand motion config found"));
  });

  test("a prompt with no animation signal emits nothing, config or not", () => {
    const { dir } = makeProject("prompt-quiet");
    assert.equal(userPrompt(dir, "Fix the rounding on invoice totals"), "{}");
  });

  test("Cursor sessions keep the Cursor output shape and get the pointer", () => {
    const { dir } = makeProject("prompt-cursor");
    const stdout = runHook(USER_PROMPT, {
      conversation_id: randomUUID(),
      cursor_version: "1.7.0",
      cwd: dir,
      prompt: ANIMATION_PROMPT,
    });
    const output = JSON.parse(stdout);
    assert.deepEqual(Object.keys(output).sort(), ["additional_context", "continue"]);
    assert.equal(output.continue, true);
    assert.ok(output.additional_context.startsWith(SUGGESTION_START));
    assert.equal(countOf(output.additional_context, SETUP_POINTER), 1);
  });
});

describe("UserPromptSubmit: prompt signals match whole words", () => {
  test("prompts whose words merely contain a signal stay silent", () => {
    const { dir } = makeProject("prompt-inside-words");
    const prompts = [
      "Add exterior paint jobs to the estimate",
      "Show the prior invoice total",
      "Draft the promotion email",
      "photograph the site",
    ];
    const loud = prompts.filter((p) => userPrompt(dir, p) !== "{}");
    assert.deepEqual(loud, []);
  });

  test("a chart request suggests data-visualization", () => {
    const { dir } = makeProject("prompt-chart");
    const skills = suggestedBy(userPrompt(dir, "add a chart to the revenue widget"));
    assert.ok(skills.includes("data-visualization"), `suggested: ${skills.join(", ")}`);
  });

  test("plural signal words still suggest", () => {
    const { dir } = makeProject("prompt-plurals");
    const expected = [
      ["Add animations to the job card", "animation-architect"],
      ["Add haptics to the save button", "ios-animations"],
    ];
    const missed = expected
      .filter(([prompt, skill]) => !suggestedBy(userPrompt(dir, prompt)).includes(skill))
      .map(([prompt]) => prompt);
    assert.deepEqual(missed, []);
    const transitions = suggestedBy(userPrompt(dir, "Make the page transitions snappier"));
    assert.ok(transitions.length > 0, "'Make the page transitions snappier' suggested nothing");
  });
});

describe("PreToolUse: animation code whole-identifier matching must still catch", () => {
  test("Swift using Core Animation classes injects ios-animations", () => {
    const { dir } = makeProject("pre-core-animation");
    const lines = [
      'let fade = CABasicAnimation(keyPath: "opacity")',
      'let shake = CAKeyframeAnimation(keyPath: "position.x")',
      'let settle = CASpringAnimation(keyPath: "transform.scale")',
      "let group = CAAnimationGroup()",
      "CATransaction.begin()",
    ];
    const missed = lines.filter((line) => {
      const stdout = editFile(newSessionId(), dir, "OPS/Views/StatusBadge.swift", "badge.alpha = 1", line);
      return !namedBy(stdout).includes("ios-animations");
    });
    assert.deepEqual(missed, []);
  });

  test("R3F material JSX with no imports injects realistic-3d", () => {
    const { dir } = makeProject("pre-r3f-jsx");
    const tags = ["meshPhysicalMaterial", "meshTransmissionMaterial", "meshReflectorMaterial"];
    const missed = tags.filter((tag) => {
      const content = [
        "export function GlassPanel() {",
        "  return (",
        "    <mesh>",
        "      <boxGeometry args={[1, 1, 0.05]} />",
        `      <${tag} roughness={0.05} />`,
        "    </mesh>",
        "  );",
        "}",
        "",
      ].join("\n");
      const stdout = writeFile(newSessionId(), dir, "src/components/GlassPanel.tsx", content);
      return !namedBy(stdout).includes("realistic-3d");
    });
    assert.deepEqual(missed, []);
  });

  test("components in animations/ and effects/ folders inject web-animations", () => {
    const { dir } = makeProject("pre-animation-folders");
    const files = {
      "src/animations/FadeIn.tsx":
        'export function FadeIn({ children }) {\n  return <div className="fade-in">{children}</div>;\n}\n',
      "src/components/effects/Glow.tsx":
        'export function Glow() {\n  return <span className="glow" />;\n}\n',
      "src/animations/easing.ts": "export const easeOut = [0.22, 1, 0.36, 1];\n",
      "src/components/effects/noise.ts": "export const grain = 0.04;\n",
    };
    const missed = Object.entries(files)
      .filter(([relPath, content]) => {
        const stdout = writeFile(newSessionId(), dir, relPath, content);
        return !namedBy(stdout).includes("web-animations");
      })
      .map(([relPath]) => relPath);
    assert.deepEqual(missed, []);
  });
});

describe("PreToolUse: brand rules once per session scope", () => {
  const opsConfig = () => ({ configText: readFileSync(OPS_PRESET, "utf-8") });
  const SWIFT_OLD = "isExpanded.toggle()";
  const SWIFT_NEW = "withAnimation(.opsCurve200) { isExpanded.toggle() }";

  test("the OPS preset yields its motion rules and the skills to load, under 2,000 bytes", () => {
    const { dir } = makeProject("rules-ops", opsConfig());
    const stdout = writeFile(newSessionId(), dir, "OPS/Views/StatusPill.swift", STATUS_PILL_SWIFT);
    const context = contextOf(stdout, "PreToolUse");
    const expected = ["cubic-bezier(0.22, 1, 0.36, 1)", "stiffness: 0", "NO spring physics", "150ms"];
    assert.deepEqual(expected.filter((text) => !context.includes(text)), [], context);
    assert.ok(namedSkills(context).includes("ios-animations"), context.slice(0, 300));
    assert.ok(Buffer.byteLength(context) <= 2000, `${Buffer.byteLength(context)} bytes`);
  });

  test("later edits in the scope name only new skills and never repeat the rules", () => {
    const { dir } = makeProject("rules-repeat", opsConfig());
    const sessionId = newSessionId();
    writeFile(sessionId, dir, "OPS/Views/StatusPill.swift", STATUS_PILL_SWIFT);
    const chart = editFile(sessionId, dir, "OPS/Views/charts/RevenueChart.swift", SWIFT_OLD, SWIFT_NEW);
    const context = contextOf(chart, "PreToolUse");
    assert.deepEqual(namedSkills(context), ["data-visualization"]);
    assert.ok(!context.includes(RULES_HEADING_MARK), "the rules must not repeat");
    assert.equal(editFile(sessionId, dir, "OPS/Views/JobCardView.swift", SWIFT_OLD, SWIFT_NEW), "{}");
  });

  test("a config with none of the rule keys yields the first 1,200 bytes of its frontmatter", () => {
    const swatches = Array.from({ length: 60 }, (_, i) => `  swatch_${i}: "#${String(i).padStart(6, "0")}"`);
    const frontmatter = ["---", "name: Plain Identity", "colors:", ...swatches, "---"].join("\n");
    const { dir, configPath } = makeProject("rules-fallback", { configText: `${frontmatter}\n\nBody.\n` });
    const context = contextOf(writeFile(newSessionId(), dir, "src/components/Hero.tsx", HERO_TSX), "PreToolUse");
    const block = `${rulesHeading("Plain Identity rules", configPath)}\n${frontmatter.slice(0, 1200)}`;
    assert.ok(context.includes(block), context);
    assert.ok(!context.includes("swatch_59"), "bytes past the first 1,200 must not be injected");
  });

  test("with no config, the setup pointer shows once per scope, then {}", () => {
    const { dir } = makeProject("rules-pointer-once");
    const sessionId = newSessionId();
    const first = contextOf(writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX), "PreToolUse");
    assert.equal(first.split("\n")[1], SETUP_POINTER);
    assert.equal(writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX), "{}");
  });

  test("a config created mid-session is shown on the next animation edit", () => {
    const { dir } = makeProject("rules-config-later");
    const sessionId = newSessionId();
    writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX);
    const configPath = join(dir, CONFIG_REL);
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(configPath, "---\nname: Late Identity\neasing:\n  enter: ease-out\n---\n");
    const context = contextOf(writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX), "PreToolUse");
    assert.equal(context, `${rulesHeading("Late Identity rules", configPath)}\n- easing: ease-out`);
  });

  test("an oversized config still keeps the notice within 2,000 bytes", () => {
    const configText = `---\nname: Loud\neasing:\n  spring: none   # ${"no springs ".repeat(300)}\n---\n`;
    const { dir } = makeProject("rules-cap", { configText });
    const context = contextOf(writeFile(newSessionId(), dir, "src/components/Hero.tsx", HERO_TSX), "PreToolUse");
    assert.ok(Buffer.byteLength(context) <= 2000, `${Buffer.byteLength(context)} bytes`);
    assert.ok(context.endsWith("…"));
  });

  test("when session state cannot be written, the notice still goes out", () => {
    const { dir } = makeProject("rules-unwritable-state");
    const sessionId = newSessionId();
    writeFileSync(sessionStateDir(sessionId), "a file where the state dir should be");
    const context = contextOf(writeFile(sessionId, dir, "src/components/Hero.tsx", HERO_TSX), "PreToolUse");
    assert.ok(namedSkills(context).includes("web-animations"), context.slice(0, 300));
    assert.equal(countOf(context, SETUP_POINTER), 1);
  });
});
