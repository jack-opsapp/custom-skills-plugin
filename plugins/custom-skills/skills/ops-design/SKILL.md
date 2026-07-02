---
name: ops-design
description: Generate well-branded OPS interfaces and assets — production code, prototypes, mocks, slides, or throwaway explorations — for OPS, operations software for the trades. Bundles the OPS visual system: color, type, fonts, brand marks, surfaces, motion, and per-surface UI kits. Use for ALL visual/UI work on any OPS surface (web app, iOS app, marketing site).
user-invocable: true
---

# OPS Design

The OPS visual system for every surface — web app, iOS app, marketing site. Military tactical minimalist: pure-black canvas, glass + hairlines, one steel-blue accent, a disciplined three-font system. Read the references below before producing anything; every color, spacing, radius, and font value must trace to a token — zero improvisation.

## Read these first (absolute paths)

- **Master reference — read before building anything:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/DESIGN.md` — the complete single-file visual system (identity, voice, color, type, surfaces, spacing, components, motion, accessibility, anti-patterns).
- **iOS / mobile work:** also read `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/mobile/MOBILE.md` — outdoor-contrast overrides, 44pt touch targets, nav/tab bar, mobile type scale. (Web has no touch targets; web control sizing traces to DESIGN.md — buttons/inputs min-height 36px, radius 5px.)
- **Web tokens — import first in any web work:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/colors_and_type.css`.
- **Canonical spec (implementation-level detail):** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/uploads/system.md` and `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/design_handoff_ops_system/canonical_spec.md`.
- **Developer handoff package:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/design_handoff_ops_system/` — implementation guide, reference components (JSX), tokens.js, implementation checklist.
- **Per-surface UI kits:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/ui_kits/` — `ops-web/` (dashboard: sidebar, topbar, widgets, FAB), `ops-site/` (marketing — heavier Mohave display), `opsapp/` (iOS field-crew screens).
- **Brand marks + fonts:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/assets/` (`ops-mark.svg`, `ops-lockup.svg`, `currentColor`) and `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/fonts/` (Cake Mono).
- **Per-token previews:** `/Users/jacksonsweet/Projects/OPS/ops-design-system/project/preview/*.html`.

## How to work

- **Production code:** use the project's Tailwind tokens (web) or `OPSStyle` tokens (iOS at `ops-ios/OPS/Styles/OPSStyle.swift`). Follow DESIGN.md for every decision. Never hardcode a color / spacing / radius / font — trace it to a token.
- **Prototypes / mocks / slides / throwaway explorations:** import `colors_and_type.css`, copy any assets/fonts you need out of `assets/` and `fonts/`, and output static HTML for the user to view.
- **If invoked with no other guidance:** ask what to build or design, clarify, then act as an expert OPS designer — HTML artifacts or production code depending on the need.
- **When done with any UI:** run `custom-skills:audit-design-system` to confirm zero hardcoded values before calling it complete.

## OPS brand — the non-negotiables

- Military tactical minimalist. Pure black canvas (`#000000`). Glass + hairlines, zero box-shadows on dark.
- Monochrome by default. Steel blue `#6F94B0` is the accent — **primary CTA and focus ring ONLY**. One accent element per screen, max. Never on links, toggles, nav, tabs, tags.
- Earth-tone semantics: olive (success), tan (attention), rose (overdue/error), brick (destructive borders only).
- Three fonts: Mohave (body, hero), JetBrains Mono (numbers, labels, `//` prefixes), Cake Mono Light 300 (uppercase display voice — buttons, titles, badges).
- Numbers are *always* mono, tabular-lining, slashed zero (`"tnum" 1, "zero" 1`), 11px minimum. Always formatted (`87%`, never `86.5671641`). Empty state is `—`, not "N/A".
- Copy is terse and tactical: `// OPERATOR :: JACKSON`, not "Welcome back!". No emoji. No exclamation points. UPPERCASE for authority, sentence case for content. For marketing copy: never lead with "AI" (say "intelligent" / describe the behavior), and "contractor" is banned (the audience is the subtrades) — defer to `ops-copywriter`.
- Motion: one easing curve `cubic-bezier(0.22, 1, 0.36, 1)`. No spring, no bounce (drag-reorder is the lone exception). Always honor `prefers-reduced-motion`.
- Icons: `lucide-react` (web) / SF Symbols (iOS) / inline SVG (marketing) today; IBM Carbon is the adopted-but-not-yet-implemented target — do not import `@carbon/icons-react` on web (not installed). Monochrome, `currentColor`, sizes 16/20/24/32. No emoji, no decorative icons.
