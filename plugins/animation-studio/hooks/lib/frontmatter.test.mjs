// hooks/lib/frontmatter.test.mjs
// Unit tests for the matchers that decide which animation skills an
// Edit/Write pulls in (import patterns) and which a prompt suggests
// (prompt signals).
// Run from the plugin root: node --test hooks/*.test.mjs hooks/lib/*.test.mjs

import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { matchesImportPatterns, matchesPromptSignals } from "./frontmatter.mjs";

// Each row: [name, content, pattern, expected].
function checkRows(rows) {
  for (const [name, content, pattern, expected] of rows) {
    test(name, () => {
      assert.equal(matchesImportPatterns(content, [pattern]), expected);
    });
  }
}

describe("matchesImportPatterns: package patterns match only as module specifiers", () => {
  checkRows([
    ["named import", 'import { motion } from "framer-motion"', "framer-motion", true],
    ["prose that says three", "three workers on site", "three", false],
    ["namespace import", "import * as THREE from 'three'", "three", true],
    [
      "subpath import",
      'import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"',
      "three",
      true,
    ],
    ["hex colour that contains d3", "color: #3d3d3d;", "d3", false],
    ["d3 namespace import", 'import * as d3 from "d3"', "d3", true],
    ["scoped package for a bare name", "import { Group } from '@visx/group'", "visx", true],
    ["CommonJS require", 'const x = require("gsap")', "gsap", true],
    [
      "dynamic import of a subpath",
      'const { ScrollTrigger } = await import("gsap/ScrollTrigger")',
      "gsap",
      true,
    ],
    ["side-effect import", "import 'gsap';", "gsap", true],
    ["re-export", 'export { motion } from "framer-motion";', "framer-motion", true],
    [
      "multi-line import",
      'import {\n  motion,\n  AnimatePresence,\n} from "framer-motion";',
      "framer-motion",
      true,
    ],
    ["scoped pattern", "import { Canvas } from '@react-three/fiber'", "@react-three/fiber", true],
    [
      "unquoted package name after 'from' in prose",
      "We moved the web app from framer-motion to CSS transitions.",
      "framer-motion",
      false,
    ],
    ["different package sharing the prefix", "import { OBJLoader } from 'three-stdlib'", "three", false],
    ["quoted string that is not a specifier", 'const label = "three";', "three", false],
    ["Array.from on a quoted string", 'const letters = Array.from("three");', "three", false],
    [
      "prose about postprocessing",
      "Site photos: postprocessing runs nightly after upload.",
      "postprocessing",
      false,
    ],
    ["git hash that contains d3", "fixed in commit d3adbeef", "d3", false],
  ]);
});

describe("matchesImportPatterns: identifier patterns match whole, case-sensitive identifiers", () => {
  checkRows([
    ["SwiftUI withAnimation call", "withAnimation(.easeOut) { isExpanded.toggle() }", "withAnimation", true],
    ["longer identifier starting with the pattern", "withAnimationX()", "withAnimation", false],
    [
      "haptic generator construction",
      "let generator = UIImpactFeedbackGenerator(style: .light)",
      "UIImpactFeedbackGenerator",
      true,
    ],
    [
      "R3F lowercase JSX intrinsic",
      '<meshPhysicalMaterial color="white" />',
      "MeshPhysicalMaterial",
      false,
    ],
    [
      "member access",
      "const material = new THREE.MeshPhysicalMaterial({ roughness: 0.2 })",
      "MeshPhysicalMaterial",
      true,
    ],
    ["longer identifier ending with the pattern", "final class AppShaderLibrary {}", "ShaderLibrary", false],
    [
      "identifier continued by $",
      "const ready = EffectComposer$.pipe(take(1))",
      "EffectComposer",
      false,
    ],
    ["JSX element", '<Lightformer form="rect" intensity={2} />', "Lightformer", true],
    [
      "camelCase R3F JSX intrinsic routes to the identifier branch",
      "<meshPhysicalMaterial transmission={1} />",
      "meshPhysicalMaterial",
      true,
    ],
    [
      "camelCase name that extends the JSX intrinsic",
      "const meshPhysicalMaterialCount = 2",
      "meshPhysicalMaterial",
      false,
    ],
  ]);
});

describe("matchesImportPatterns: pattern lists", () => {
  const dataVizPatterns = ["d3", "recharts", "visx", "nivo"];

  test("matches when any pattern in the list matches", () => {
    assert.equal(
      matchesImportPatterns('import { BarChart } from "recharts";', dataVizPatterns),
      true
    );
  });

  test("a note full of look-alike words matches none of the packages", () => {
    assert.equal(
      matchesImportPatterns("Swatch #3d3d3d, three recharts-style mockups, visx or nivo later.", dataVizPatterns),
      false
    );
  });

  test("an empty pattern never matches", () => {
    assert.equal(matchesImportPatterns("any content at all", [""]), false);
  });

  test("no content or no patterns means no match", () => {
    assert.equal(matchesImportPatterns("", ["three"]), false);
    assert.equal(matchesImportPatterns("import 'three'", undefined), false);
  });
});

describe("matchesPromptSignals: phrases match as whole words, case-insensitively", () => {
  // Each row: [name, prompt, phrase, expected].
  const rows = [
    ["'motion' inside 'promotion'", "Draft the promotion email", "motion", false],
    ["'graph' inside 'photograph'", "photograph the site", "graph", false],
    ["'graph' at the start of 'graphite'", "Match the graphite trim colour", "graph", false],
    ["'ior' inside 'exterior'", "Add exterior paint jobs to the estimate", "ior", false],
    ["'ior' inside 'prior'", "Show the prior invoice total", "ior", false],
    ["'ior' as its own word, upper case", "what IOR should glass use", "ior", true],
    ["'chart' as its own word", "add a chart to the revenue widget", "chart", true],
    ["multi-word phrase", "set up a framer motion transition", "framer motion", true],
    ["'.' in a phrase is literal", "split this into three js files", "three.js", false],
    ["plural 'animations'", "Add animations to the job card", "animation", true],
    ["plural 'transitions'", "Make the page transitions snappier", "transition", true],
    ["plural 'haptics'", "Add haptics to the save button", "haptic", true],
  ];
  for (const [name, prompt, phrase, expected] of rows) {
    test(name, () => {
      assert.equal(matchesPromptSignals(prompt, { phrases: [phrase] }), expected);
    });
  }

  test("an empty phrase never matches", () => {
    assert.equal(matchesPromptSignals("Fix the login bug.", { phrases: [""] }), false);
  });
});
