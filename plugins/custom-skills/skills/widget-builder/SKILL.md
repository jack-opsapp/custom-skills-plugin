---
name: widget-builder
description: Build and audit OPS dashboard widgets following the HUD-to-Console design system. Enforces size tiers, zone anatomy, color tokens, typography, and the 10-point quality checklist. Use when creating, modifying, or auditing any dashboard widget.
metadata:
  priority: 12
  pathPatterns:
    - "src/components/dashboard/widgets/**"
    - "**/*-widget.tsx"
    - "src/components/dashboard/widget-shell.tsx"
    - "src/components/dashboard/widget-grid.tsx"
  promptSignals:
    phrases:
      - "widget"
      - "dashboard widget"
      - "create widget"
      - "build widget"
      - "audit widget"
      - "fix widget"
      - "widget design"
      - "widget size"
      - "widget anatomy"
---

# OPS Widget Builder

Build and audit dashboard widgets following the **HUD-to-Console** design system. This skill is the single source of truth for widget conventions.

**Spec:** `docs/superpowers/specs/2026-03-30-widget-design-system.md` (ops-web; written before the 2026-04-17 Kosugi → JetBrains Mono migration, so its font classes are stale — this skill and DESIGN.md are current)

## Reference Files

Load these when needed:

| File | When to Load |
|------|-------------|
| `references/widget-reference.md` | Creating or auditing a specific widget — has per-widget specs (purpose, data, content per tier, actions) |
| `references/dashboard-strategy.md` | Planning dashboard layouts, choosing defaults, making design decisions |
| `references/setup-personalization.md` | Working on default widget selection, setup flow, or onboarding personalization |

**Data model reference:** `ops-software-bible/03_DATA_ARCHITECTURE.md` (do not duplicate — read directly when needed)

## Required Companion Skills

Load these BEFORE writing any widget code:

| Skill | When |
|-------|------|
| `ops-design` | Always — OPS surface, spacing, border and type rules (reads DESIGN.md) |
| `animation-studio:animation-architect` | When the widget includes transitions or motion |
| `animation-studio:data-visualization` | When the widget includes charts, gauges, sparklines, or metric displays |
| `ops-copywriter:ops-copywriter` | When writing user-facing labels, empty states, or error messages |

---

## 1. Size Tiers

The dashboard uses a CSS grid (`widget-grid.tsx`): `grid-cols-2 md:grid-cols-4 xl:grid-cols-8 2xl:grid-cols-12` — 12 columns at ≥1536px, 8 at ≥1280px, 4 at ≥768px, 2 below — with `gridAutoRows: 140px`, `gridAutoFlow: "dense"`, and a gap from `WIDGET_GAP_VALUES` (`src/stores/preferences-store.ts`): none 0 / tight 4 / **normal 8 (default)** / relaxed 16. Spans live in `COL_SPAN_CLASSES` / `ROW_SPAN_CLASSES` (`widget-shell.tsx`).

| Tier | Cols (2xl) | Cols at xl / md / below md | Row Span | Pixel Height | Content Contract |
|------|-----------|----------------------------|----------|-------------|------------------|
| **XS** | 1 | 1 / 1 / 1 | 1 | 140px | Hero number on top, title + subtitle below. Nothing else. |
| **SM** | 2 | 2 / 2 / 1 | 1 | 140px | Hero on top + supporting context (sparkline, secondary stat). 2-second glance max. |
| **MD** | 6 | 4 / 4 / 2 | 2 | 288px | Metric + visualization (chart, list, funnel). Up to 5 list items. |
| **LG** | 6 | 4 / 4 / 2 | 4 | 584px | Full operational detail. Lists with inline actions. Filters. |
| **XL** | 6 | 4 / 4 / 2 | 6 | 880px | Console panel. Data tables, full interactivity, bulk actions. |

MD / LG / XL are half the grid at 2xl (6 of 12) and xl (4 of 8), full width at md (4 of 4) and below (2 of 2). Heights are rows × 140 + gaps at the default 8px. Measured widths: XS 167px at a 1512px viewport / 143px at 1920px; SM 342 / 293; MD and LG 692 / 896 (`docs/artifacts/widget-conformance-2026-09-28/README.md`). DESIGN.md §10 carries the same table.

In customize mode the grid shows 1×1 empty slots (`grid-placeholder-cell.tsx`): resting = flat 20% white fill; a tray widget dragged over a slot = 1.5px inset `--text-2` hairline. Neutral — never the accent.

**Rule:** Content is CUT at smaller tiers, never squeezed. If it doesn't fit, it doesn't render.

---

## 2. Widget Anatomy (Zone System)

### XS/SM: Hero-First Layout

At compact sizes (XS/SM), the hero number leads — it's the first thing the eye hits. Title and context sit below.

```
┌─────────────────────────────────┐
│ HERO NUMBER              [↗]   │  Hero on top. ArrowUpRight icon at SM only.
│ TITLE                          │  WidgetTitle (JetBrains Mono 11px, uppercase), below hero.
│ supporting text / visual       │  SM only. Sparkline, trend, top category.
└─────────────────────────────────┘
```

**XS specifics:**
- `Card` with default `p-2`, inner `div` with `pt-3` (anchors hero at fixed Y position)
- Hero uses `text-display` (28px) for values ≤ 4 chars, `text-data-lg` (20px) for longer values
- No footer, no navigation icon, no detail zone

**SM specifics:**
- `Card p-0`, inner `div p-3` (uniform 24px — ops-web's spacing scale is 8px-based, so `p-3` = 24px; no double-padding)
- Hero uses `text-data-lg` (20px)
- `ArrowUpRight` icon button (`w-[14px] h-[14px]` icon, `p-0.5`, hover:bg only) in hero row
- Supporting visual allowed (sparkline, trend chevron, single stat) — but NO lists, charts, or ring gauges
- No text footer links — the icon button replaces them

### MD+: Standard Zone System

At MD and above, the standard zone system applies:

```
┌─────────────────────────────────┐
│ HEADER                          │  WidgetTitle: JetBrains Mono 11px, uppercase, // prefix, text-text-3.
├─────────────────────────────────┤
│ HERO ZONE                       │  The single most important metric.
├─────────────────────────────────┤
│ DETAIL ZONE                     │  MD+ only. Chart, list, funnel.
│                                 │  overflow-y-auto scrollbar-hide.
├─────────────────────────────────┤
│ ACTION ZONE                     │  LG+ only. Inline actions, filters.
├─────────────────────────────────┤
│ FOOTER                          │  Link to detail page.
│                                 │  JetBrains Mono, micro (11px), uppercase, text-text-3.
└─────────────────────────────────┘
```

**MD specifics:**
- `Card p-0`, inner `div p-3` (uniform 24px)
- Header at top (`WidgetTitle`), hero below, detail zone fills remaining space
- Footer text link at bottom

| Tier | Hero First? | Header | Hero | Detail | Action | Footer/Icon |
|------|------------|--------|------|--------|--------|-------------|
| XS   | yes        | below  | yes  | —      | —      | —           |
| SM   | yes        | below  | yes  | —      | —      | icon        |
| MD   | no         | above  | yes  | yes    | —      | text        |
| LG   | no         | above  | yes  | yes    | yes    | text        |
| XL   | no         | above  | yes  | yes    | yes    | text        |

Use helpers from `@/lib/widget-tokens` (there is no `showFooter` — the text footer renders at MD+, i.e. `!isCompact(size)`):
```typescript
import { isCompact, showDetail, showActions } from "@/lib/widget-tokens";
```

### Padding Rules

**WidgetShell provides the frosted glass backdrop.** Card adds its own background/border on top. To avoid double-padding:

| Tier | Card | Inner div | Content inset (t r b l) |
|------|------|-----------|---------------|
| XS   | default `p-2` | `pt-3` only | `40 16 16 16` — the 24px `pt-3` is the hero anchor |
| SM   | `p-0` | `p-3` | `24` uniform |
| MD / LG / XL | `p-0` | `p-3` | `24` uniform |

Only the XS hero anchor stacks on the Card's padding. A Card that keeps its default `p-2` around an inner `p-3` (40px) or `px-3 py-2` (40px sides, 32px top/bottom) is double padding.

ops-web remaps Tailwind's numeric spacing to 8px units (`p-2` = 16px, `p-3` = 24px, `h-4` = 32px). Never size icons or controls with numeric `h-`/`w-` utilities — use `icon-16|20|24|32`, `control-28|32|36|40`, or explicit px (`w-[14px]`).

---

## 3. Color Tokens

**ZERO hardcoded hex values.** Every color must come from design tokens.

### In className (preferred):
Use Tailwind classes: `text-status-warning`, `bg-financial-revenue`, `bg-fill-neutral`, etc.

### In inline styles (charts, SVGs):
Import from `@/lib/widget-tokens`:
```typescript
import { WT } from "@/lib/widget-tokens";

// Usage:
style={{ backgroundColor: WT.revenue }}
style={{ color: WT.success }}
style={{ fill: WT.fillNeutral }}
```

### Available tokens:

| Token | Resolves to | Use Case |
|-------|-------------|----------|
| `WT.revenue` | `--color-financial-revenue` (tan `#C4A868`) | Revenue / income |
| `WT.profit` | `--color-financial-profit` (olive `#9DB582`) | Profit / margin |
| `WT.cost` | `--color-financial-cost` (rose `#B58289`) | Cost / expense |
| `WT.receivables` | `--color-financial-receivables` (`#D4A574`) | Receivables / aging |
| `WT.overdue` | `--color-financial-overdue` (brick `#93321A`) | Overdue / past-due — bars and dots only, never text |
| `WT.current` | `--color-financial-current` (olive) | Current / not-yet-due A/R — first step of the aging ramp |
| `WT.success` | `--color-status-success` (olive) | Healthy / positive |
| `WT.warning` | `--color-status-warning` (tan) | Warning / attention |
| `WT.error` | `--color-status-error` (rose `#B58289`) | Error, overdue, negative delta — safe for text (6.2:1) and marks |
| `WT.destructive` | `--color-status-destructive` (brick `#93321A`) | Destructive — borders and dots ONLY, never text (2.5:1 on black) |
| `WT.neutral` | `--text-3` (`#8A8A8A`) | Data with no semantic meaning — marks, strokes, dots, icons, text (5.4:1) |
| `WT.neutralStrong` | `--text-2` (`#B5B5B5`) | The emphasised neutral (10.3:1) |
| `WT.errorMuted` / `warningMuted` / `successMuted` | the status colour at 70% | Chart fills for bars/segments — not badges, not text |
| `WT.muted` | `rgba(255,255,255,0.15)` | Neutral fill — marks only, never text |
| `WT.faint` | `rgba(255,255,255,0.08)` | Very subtle fill — marks only |
| `WT.fillNeutral` / `fillNeutralDim` | `--fill-neutral` / `--fill-neutral-dim` | Neutral data bars / tracks and skeletons |
| `WT.glass` / `glassDense` / `surfaceInput` | surface variables | Surface fills for inline-styled overlays |

**There is no accent token.** `WT.accent`, `WT.accentMuted` and `WT.accentSubtle` were removed: the steel-blue accent is the primary CTA and the focus ring only, never a data colour (DESIGN.md §3). Data with no meaning is `WT.neutral` / `WT.neutralStrong`.

### Helpers (same module)

| Export | Use |
|--------|-----|
| `textColorFor(markColor)` | The colour to set TEXT in for a mark. Returns the mark colour when it is text-safe (the financial / status colours, `WT.error`, `WT.neutral`, `WT.neutralStrong`); rose (`WT.error`) for brick (`WT.overdue` / `WT.destructive`); `WT.neutralStrong` for anything else (fills, user-chosen type colours). Route every mark colour that reaches a text slot through it. |
| `WT_SERIES` / `seriesColor(index)` | Categorical series with no semantic meaning (e.g. lead sources): a brightest-first neutral ramp — `--text`, `--text-2`, `--text-3`, `--text-mute`, then `--text-mute` at 70%. Ranks past the ramp keep the last step. Marks only — the last two steps are below text contrast. |
| `TAG_VARIANT_MARK` | The bar / dot colour for a `Tag` variant (neutral → `WT.neutral`, olive → `WT.success`, tan → `WT.warning`, rose → `WT.error`, dim / mute → `WT.muted`), so a row's mark and its status tag never disagree. |

---

## 4. Typography

| Element | Font | Size | Additional |
|---------|------|------|------------|
| Widget title | `<WidgetTitle>` (`font-mono`) | `text-micro` (11px) | `uppercase tracking-[0.16em] text-text-3`, `//` prefix in `text-text-mute` |
| Hero number (XS) | `font-mono` | `text-display` (28px, ≤4 chars) or `text-data-lg` (20px, >4 chars) | `font-bold`, anchored at `pt-3` |
| Hero number (SM) | `font-mono` | `text-data-lg` (20px) | `font-bold` |
| Hero number (MD+) | `font-mono` | `text-display` (28px) | `font-bold` |
| Hero label | `font-mohave` | `text-caption-sm` | `text-text-2` |
| Trend indicator | Lucide chevron | `w-[12px] h-[12px]` (XS/SM), `w-icon-16 h-icon-16` (MD+) | `ChevronUp`/`ChevronDown`/`ChevronRight` — NEVER unicode arrows |
| List item title | `font-mohave` | `text-card-body` | `font-medium text-text` |
| List item subtitle | `font-mohave` | `text-caption-sm` | `text-text-3` |
| Chart axis | `font-mono` | `text-micro` (11px floor) | `uppercase text-text-3` |
| Footer link | `font-mono` | `text-micro` | `uppercase tracking-[0.16em] text-text-3 hover:text-text-2` |
| Action button | `font-cakemono` | `text-cake-button` (14px, weight 300) | `uppercase` |
| Empty state | `font-mohave` (values in `font-mono`) | `text-caption-sm` | `text-text-3`; empty value is `$0`, `0%` or `—` |

**Readable text floor is `text-text-3` (#8A8A8A, 5.4:1).** `text-text-mute` and `text-text-disabled` (both #6A6A6A, 3.4:1) are decorative only — the `//` prefix, separators — never axis labels, empty states, subtitles or icons at rest. `text-text-primary` / `text-text-secondary` / `text-text-tertiary` are legacy aliases of `text-text` / `text-text-2` / `text-text-3` (same hex); write the spec names.

JetBrains Mono renders at 300–700 (self-hosted variable woff2 in ops-web), so `font-light`, `font-medium`, `font-semibold` and `font-bold` on `font-mono` all resolve to real weights.

Use `HERO_SIZE_CLASS` from widget-tokens:
```typescript
import { HERO_SIZE_CLASS, isCompact } from "@/lib/widget-tokens";

const heroClass = isCompact(size) ? HERO_SIZE_CLASS.compact : HERO_SIZE_CLASS.expanded;
```

---

## 5. Tooltips

Use the portaled `WidgetTooltip` from `./shared/widget-tooltip`:

```typescript
import { WidgetTooltip, TooltipRow } from "./shared/widget-tooltip";

// Pass anchorRef for viewport-relative positioning:
<WidgetTooltip visible={tooltip.visible} x={tooltip.x} y={tooltip.y} anchorRef={chartRef} anchor="above">
  <TooltipRow label="Revenue" value="$12,400" color={WT.revenue} />
</WidgetTooltip>
```

**Never** use absolute-positioned tooltip elements inline — they get clipped by `overflow-hidden`.

---

## 6. Widget Component Template

Use this scaffold for every new widget:

```tsx
"use client";

import { useMemo } from "react";
import type { WidgetSize } from "@/lib/types/dashboard-widgets";
import { WT, HERO_SIZE_CLASS, isCompact, showDetail, showActions } from "@/lib/widget-tokens";
import { WidgetSkeleton } from "./shared/widget-skeleton";
import { WidgetTitle } from "./shared/widget-title";
import { ScrollFade } from "./shared/scroll-fade";

interface [Name]WidgetProps {
  size: WidgetSize;
  config?: Record<string, unknown>;
  isLoading?: boolean;
  onNavigate?: (path: string) => void;
  // data props...
}

export function [Name]Widget({ size, config, isLoading, onNavigate }: [Name]WidgetProps) {
  const compact = isCompact(size);
  const heroClass = compact ? HERO_SIZE_CLASS.compact : HERO_SIZE_CLASS.expanded;

  if (isLoading) {
    return <WidgetSkeleton variant="stat" />; // or bar-chart | horizontal-bars | list | ring | funnel | timeline
  }

  return (
    <div className="h-full flex flex-col p-3">
      {/* HEADER — always */}
      <div className="flex items-center justify-between mb-2">
        <WidgetTitle>Widget Title</WidgetTitle>
      </div>

      {/* HERO ZONE — always */}
      <div className="flex items-baseline gap-2">
        <span className={`font-mono font-bold text-text ${heroClass}`}>
          {/* Hero number */}
        </span>
      </div>

      {/* DETAIL ZONE — MD+ */}
      {showDetail(size) && (
        <ScrollFade className="mt-3">
          {/* Chart, list, funnel */}
        </ScrollFade>
      )}

      {/* ACTION ZONE — LG+ */}
      {showActions(size) && (
        <div className="mt-3 pt-2 border-t border-border-subtle">
          {/* Inline actions */}
        </div>
      )}

      {/* FOOTER — MD+ (SM navigates via the ArrowUpRight icon) */}
      {!compact && (
        <button
          onClick={() => onNavigate?.("/detail-page")}
          className="mt-auto pt-2 font-mono text-micro text-text-3 uppercase tracking-[0.16em] hover:text-text-2 transition-colors text-left"
        >
          View All
        </button>
      )}
    </div>
  );
}
```

---

## 7. Creating a New Widget

1. **Data:** Identify which hooks to use (`useInvoices`, `useTasks`, etc.)
2. **Registry:** Add entry to `WIDGET_TYPE_REGISTRY` in `src/lib/types/dashboard-widgets.ts`:
   - `label`, `description`, `dataSource`, `category`, `tags`, `icon`, `supportedSizes`, `defaultSize`, `configSchema`, `allowMultiple`, optional `requiredPermission`
3. **Content per tier:** Define what renders in each zone at each supported size
4. **Scaffold:** Copy the template, implement zones
5. **Wire up:** Add to `renderWidgetContent()` switch in `src/app/(dashboard)/dashboard/page.tsx`
6. **Audit:** Run the 10-point checklist

---

## 8. Audit Checklist (10 Points)

Every widget MUST pass ALL 10 checks before shipping:

- [ ] **1. Colors** — Zero hardcoded hex. All from `WT.*` tokens or Tailwind classes. No accent on data, tags or empty slots; readable text on `text-3` or brighter; brick never text.
- [ ] **2. Typography** — Correct font/size per the table in Section 4.
- [ ] **3. Anatomy** — Zone system followed. Each size tier shows only allowed zones.
- [ ] **4. Content budget** — XS/SM are genuinely glanceable (2-second read). No squeezed charts.
- [ ] **5. Overflow** — Detail zone wrapped in `<ScrollFade>` from `./shared/scroll-fade`. Shows gradient fades at top/bottom when content overflows.
- [ ] **6. Tooltips** — Portaled `WidgetTooltip` with `anchorRef`. No inline absolute tooltips.
- [ ] **7. Navigation** — XS/SM tap navigates to detail page. `onNavigate` wired.
- [ ] **8. Loading** — Skeleton state at every supported size.
- [ ] **9. Empty state** — Graceful display when data is empty/zero.
- [ ] **10. Reduced motion** — All animations respect `prefers-reduced-motion`.

---

## 9. Trend Indicators

**NEVER use unicode arrows** (`↑`, `↓`, `→`). Always use Lucide chevron icons:

```tsx
import { ChevronUp, ChevronDown, ChevronRight } from "lucide-react";

// XS/SM: 12px (numeric w-3 renders 24px in ops-web)
{trend === "up" ? (
  <ChevronUp className="w-[12px] h-[12px] text-olive" />
) : trend === "down" ? (
  <ChevronDown className="w-[12px] h-[12px] text-rose" />
) : (
  <ChevronRight className="w-[12px] h-[12px] text-text-3" />
)}
```

**No +/- prefix on values.** The chevron carries direction and olive/rose color reinforces it — never color alone (DESIGN.md §15). Never render `+$29.8K` — just `$29.8K` with the up chevron in olive.

---

## 10. Status Badges

Every badge is the shared `<Tag>` from `@/components/ui/tag`, with its variant from `statusTagVariant(kind, raw)` in `@/lib/utils/status-tag-variant` — the single status palette Books and the ⌘K palette also use. Never hand-roll badge styling and never write a second status → colour table.

```tsx
// Entity statuses inside a widget — WidgetStatusBadge renders <Tag> through statusTagVariant():
<WidgetStatusBadge status={invoice.status} entity="invoice" />

// Anything else:
import { Tag } from "@/components/ui/tag";
import { statusTagVariant } from "@/lib/utils/status-tag-variant";
<Tag variant={statusTagVariant("document", invoice.status)}>{label}</Tag>
```

Spec (DESIGN.md §9 Tags): JetBrains Mono 500, `text-micro` (11px), `tracking-tag` (0.12em), uppercase, `rounded-chip` (4px), `2px 6px` padding.

| Variant | Text | Fill | Border | Meaning |
|---------|------|------|--------|---------|
| `neutral` (default) | `text-2` | `rgba(255,255,255,0.05)` | `--line` | Live state with no charge |
| `olive` | `--olive` | `--olive-soft` (12%) | `--olive-line` (30%) | Moved or landed — paid, approved, completed |
| `tan` | `--tan` | `--tan-soft` (12%) | `--tan-line` (30%) | Needs the operator's attention |
| `rose` | `--rose` | `--rose-soft` (12%) | `--rose-line` (30%) | A loss — past due, declined, lost |
| `dim` | `text-3` | transparent | `--line` | Retired / inert — draft, void, cancelled |

Earth tones ONLY when the colour carries meaning. Bars and dots in the same row take `TAG_VARIANT_MARK[variant]` so they match the tag. Never: text below 11px, `rounded-sm` or `rounded-full`, an accent-coloured tag, brick as tag text.

---

## 11. Navigation (SM Icon Button)

At SM, navigation uses a 14px `ArrowUpRight` icon button instead of text footer links:

```tsx
import { ArrowUpRight } from "lucide-react";

// Inside the hero row, right-aligned:
<button
  onClick={(e) => { e.stopPropagation(); onNavigate("/path"); }}
  className="p-0.5 rounded-sm text-text-3 hover:text-text-2 hover:bg-surface-hover transition-colors"
>
  <ArrowUpRight className="w-[14px] h-[14px]" />
</button>
```

At MD+, use text footer links as before.

---

## 12. ScrollFade (Scroll Indicators)

Every scrollable detail zone MUST use the `ScrollFade` component instead of a raw `overflow-y-auto` div:

```tsx
import { ScrollFade } from "./shared/scroll-fade";

// Replaces: <div className="flex-1 overflow-y-auto scrollbar-hide">
<ScrollFade>
  {/* list content, chart, etc. */}
</ScrollFade>
```

`ScrollFade` provides `flex-1`, `overflow-y-auto`, and `scrollbar-hide` internally. It adds gradient fade overlays at top/bottom to indicate scrollable content. Fades appear/disappear based on scroll position via `onScroll` + `ResizeObserver`.

Pass extra classes via `className` prop if needed: `<ScrollFade className="mt-3 pt-2 border-t border-border-subtle">`.

---

## 13. LG Content Density

**LG widgets (584px) must fill their space.** No large empty areas. Every pixel should earn its place.

- Remove item caps or increase them significantly at LG (`showActions(size)` branch): aim for 10-15 items, not 3-5
- Scale chart/bar heights up at LG: compact 14px → MD 20px → **LG 24px**
- Show additional context that MD doesn't have (conversion rates, project names, member tasks, expiring estimates)
- If a widget genuinely has no data, show a meaningful empty state — not just centered text with massive padding
- **Never ship a placeholder widget at LG.** Wire it to real data or don't support the size.

---

## 14. Common Violations to Watch For

| Violation | Fix |
|-----------|-----|
| `#C4A868` hardcoded | `WT.warning` or `WT.revenue` |
| `#B58289` hardcoded | `WT.error` / `text-status-error` / `text-rose` (or `WT.cost` when it means cost) |
| `#6B8F71` hardcoded | `WT.success` |
| `#597794` / `#6F94B0` hardcoded, or `WT.accent` / `accentMuted` / `accentSubtle` / `text-ops-accent` on data | Removed from WT — accent is the primary CTA (`<Button variant="primary">`) and the focus ring only. Data with no meaning → `WT.neutral` / `WT.neutralStrong` / `WT.fillNeutral`; data with meaning → its semantic token |
| `text-ops-error` (or brick `WT.overdue` / `WT.destructive`) as text | `text-status-error` / `text-rose` / `WT.error`, or `textColorFor(mark)` — brick is borders and dots only |
| `text-text-mute` / `text-text-disabled` on readable text (empty states, axes, subtitles, icons at rest) | `text-text-3` — mute is decorative only (`//`, separators) |
| Hue per category with no meaning (lead sources, channels) | `seriesColor(index)` from `WT_SERIES` |
| `border-border-primary` | `border-border` or `border-border-subtle` |
| `text-text-quaternary` | `text-text-3` |
| Chart at XS size | Remove — XS is hero number only |
| Unicode arrows `↑↓→` | Use Lucide `ChevronUp`/`ChevronDown`/`ChevronRight` |
| `+$29.8K` prefix | Remove — the chevron (reinforced by olive/rose) shows direction, not a prefix |
| Hand-rolled badge (`text-[9px]`/`text-[10px]`, `rounded-sm`/`rounded-full`, `bg-{color}/15`, local colour map) | `<Tag variant={statusTagVariant(kind, raw)}>` or `WidgetStatusBadge` — 11px, 4px `rounded-chip`, §9 tones |
| Text footer at SM | Replace with `ArrowUpRight` icon button |
| `CardHeader`/`CardTitle` in widgets | Use `<WidgetTitle>` (`font-mono text-micro uppercase tracking-[0.16em] text-text-3`) |
| `font-kosugi` anywhere | `font-mono` — Kosugi was removed 2026-04-17; the class resolves to nothing in ops-web |
| Numeric `w-3 h-3` / `h-4 w-4` on icons | Explicit px or `icon-*` tokens — numeric spacing renders double in ops-web |
| Double padding — Card without `p-0` wrapping an inner `p-3` / `px-3` at SM and up (40px or 40/32px inset) | Card `p-0` + inner `p-3` = 24px. Only the XS hero anchor keeps the Card default + inner `pt-3` |
| Title above hero at XS/SM | Hero FIRST, title below — hero-first layout |
| No loading skeleton | Add `WidgetSkeleton` or custom skeleton |
| Fixed bar height all sizes | Scale: compact `h-[14px]`, md `h-[20px]`, lg+ `h-[24px]` |
| Empty state before size check | Size-specific empty states — XS empty must match XS layout pattern |
