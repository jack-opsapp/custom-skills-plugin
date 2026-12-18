---
name: wireframe
description: Generate structured wireframes and interactive design variants for UI layouts. Use when designing new screens, planning layouts, or exploring design options before coding. Generates 4+ variants and scans codebase for existing patterns.
---

# Wireframe Skill

Generate structured wireframes to visualize UI layouts and information hierarchy before writing code. Act as a seasoned UX designer for early-stage design exploration.

## When to Use

- Designing a new screen or feature
- Exploring layout options before committing to code
- Stakeholder alignment on structure before visual design
- Mapping information hierarchy and user flows

## Process

### Step 1: Scan Existing Patterns

Before proposing anything, check the codebase for:
- Existing component patterns (navigation, cards, lists, forms)
- Color tokens and spacing conventions
- Screen structure conventions (headers, FABs, bottom nav)
- Similar screens for reference

### Step 2: Produce 4 Variants

Always generate **4 distinct layout variants** — not variations on one theme, but genuinely different structural approaches:

1. **Hierarchical** — Top-down information priority, clear visual weight progression
2. **Dashboard/Grid** — Card-based, scannable, data-dense
3. **Flow-focused** — Single primary action, progressive disclosure
4. **Hybrid** — Combines elements from multiple patterns unique to this use case

### Step 3: Wireframe Format

For each variant, output:

```
VARIANT [N]: [Name]
Strategy: [1 sentence on the structural logic]

┌─────────────────────────────┐
│  [HEADER / NAV]             │
├─────────────────────────────┤
│  [PRIMARY CONTENT ZONE]     │
│    ┌──────┐  ┌──────┐      │
│    │ card │  │ card │      │
│    └──────┘  └──────┘      │
├─────────────────────────────┤
│  [SECONDARY ZONE]           │
│    • item                   │
│    • item                   │
└─────────────────────────────┘
       [FAB / ACTION]

Components: List of needed components
Navigation: How user moves in/out
Key interaction: Primary tap target
```

### Step 4: Recommend

After showing all 4, recommend ONE with reasoning:
- Why this structure fits the user's mental model
- How it aligns with existing app patterns
- What interaction pattern it best supports

### Step 5: Offer to Implement

```
Which variant? I can implement it using the existing design system.
```

## OPS Project Notes

When working in OPS (iOS app: SwiftUI, `ops-ios/`; web app: Next.js, `ops-web/`), load the `ops-design` skill first:
- Respect the dark theme (`#000000` canvas, `#EDEDED` text)
- Steel blue (`#6F94B0`) for the primary CTA and focus ring only; earth tones (olive `#9DB582`, tan `#C4A868`, rose `#B58289`) only for semantic state, never decoration
- iOS: 44pt minimum touch targets (48pt preferred; `mobile/MOBILE.md`). Web has no touch targets. 8px grid
- iOS primary action: one floating CTA per screen (MOBILE.md §8)
- Reference existing components: iOS `ops-ios/OPS/Styles/Components/` (`OPSCard`, `SectionCard`, `FormTextField`, `StatusBadge`, `EmptyStateView`, `SegmentedControl`); web `ops-web/src/components/ui/` and `ops-design-system/project/ui_kits/ops-web/`
- Account for the iOS tab bar (49pt + 34pt safe area) or the web sidebar and top bar in layout space
