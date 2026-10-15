---
name: writing-plans
description: Plan multi-step OPS work using Superpowers task decomposition and self-review, with current OPS design, ownership, verification, and authorization rules. Use before implementation when the work needs a durable plan.
---

# Writing plans for OPS

This is the OPS adaptation of `superpowers:writing-plans`. Read the installed upstream skill for scope checks, file responsibilities, task sizing, explicit interfaces, review focus, and self-review. Use the current skill registry rather than a versioned cache path. The OPS choices below replace its plan template and handoff defaults; current user and repository instructions remain authoritative. Do not copy the upstream skill into this one or start its execution handoff separately.

Announce that you are using `custom-skills:writing-plans`. Scale the plan to the work: a small fix does not need a feature-sized document or a new checkout just to plan it.

## Establish the actual work

Read the root and affected repository instructions, accepted request/spec, relevant Bible sections, and the code that establishes existing behavior. Resolve routine engineering choices from those sources. Preserve accepted product decisions and existing authorization; do not ask Jackson to review architecture, code, or a plan as a routine gate. Honor an explicit plan-only request or user-requested review stop. Ask only for an unresolved product/taste choice, genuine scope fork, or required authorization, while progressing independent work.

For report-driven work, load `ops-bug-pm` and retain its canonical IDs, current owner, holds, cohort, scope, and delivery evidence. Keep unrelated codebases in separate work units; coordinate them together only for an evidenced shared contract or root cause. A plan does not claim work, transfer PM ownership, or create a second tracker.

Inspect existing checkouts and ownership before proposing isolation. Reuse a suitable checkout; follow OPS branch rules for small changes and large features, preserving dirty/shared work. Creating a new branch or worktree is not a prerequisite for every plan.

## Load the applicable OPS guidance

Record relevant skills in the plan; load their instructions when they affect a planning decision. Do not load every design or platform skill for backend-only work.

- **Visual/UI work:** `custom-skills:ops-design`; read `ops-design-system/project/DESIGN.md`. Web uses its `colors_and_type.css` and the project's mapped tokens. Mobile also reads `mobile/MOBILE.md`; OPS iOS implementation tokens are `ops-ios/OPS/Styles/OPSStyle.swift`. Resolve paths from the OPS root and verify the target surface's actual token source.
- **Web/product/mobile layout:** `frontend-design:frontend-design`, `custom-skills:interface-design`, `custom-skills:mobile-ux-design`, and other design skills required by root instructions for that surface. Plan `custom-skills:audit-design-system` and rendered-flow inspection before completion.
- **Motion:** `animation-studio:animation-architect` first, then its platform skill. Use current OPS motion tokens, reduced-motion behavior, and the library already shipped. `custom-skills:Elite Animations` can supply applicable web techniques after the architect; generic examples never override OPS motion rules.
- **Product copy:** `ops-copywriter:ops-copywriter`. **Data/API work:** relevant Bible contracts and verified live schemas before queries or migrations, using the applicable Supabase skill.

Name token references and existing components, not invented values. Resolve missing references yourself against canonical sources; bring Jackson a taste decision only if a real design choice remains.

## Produce an executable plan

Save to the existing plan location, otherwise `docs/plans/YYYY-MM-DD-<feature-name>.md`. Preserve a usable current plan rather than starting a parallel one. Include:

- Goal, accepted scope/exclusions, observable acceptance conditions, and the actual spec/brief source. A complete user brief can be the spec; do not manufacture a separate approval document.
- Architecture, relevant technologies, exact global constraints, required skills/design sources, ownership and release limits.
- Independently meaningful tasks with exact files, dependencies, consumed/produced interfaces, key implementation details, and concrete test cases/commands with expected behavior. Fold setup and documentation into the deliverable they support. Do not split tasks merely to generate more reviews or commits.
- Review focus: the material failure modes implied by the request and where each is verified. Use the relevant set, not an arbitrary quota. Include UI, cross-surface compatibility, and release-order proof where applicable.
- Recovery notes: current checkout/base, applicable existing evidence, decisions, blockers, and next action. For reports these point to the canonical tracker/handoff; otherwise keep progress in this plan.

Use upstream self-review to check requirement coverage, placeholders, interface/type consistency, and failure-mode coverage. Inspect real code rather than inventing APIs. Plan meaningful behavior tests and required checks; do not prescribe repeated broad suites or tests that merely mirror trivial edits. Keep the relevant Bible update in scope.

## Continue within the authorization

Set the plan's execution instruction to **`custom-skills:executing-plans`**, retaining this OPS adaptation even when upstream methods are used. Prefer execution in the current session; preserve an explicitly chosen method. Delegate only when authorized and useful, with bounded ownership and current model/capacity rules. Never require a fresh worker/reviewer for every task or create a new user-visible chat without its authorization.

For already-authorized implementation, briefly state the outcome and chosen approach, then continue without a routine plan sign-off or execution-method menu. A plan-only request ends with the plan. Push, deploy, migration, provider/business-state, device, and App Store actions retain their exact approval gates.
