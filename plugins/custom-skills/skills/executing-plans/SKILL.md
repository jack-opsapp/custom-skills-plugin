---
name: executing-plans
description: Execute an existing OPS plan continuously using Superpowers implementation and verification methods, while preserving OPS design, existing tracker ownership, focused proof, and exact release approvals.
---

# Executing plans for OPS

This is the OPS adaptation of `superpowers:executing-plans`. Read the installed upstream skill for continuous implementation, interface preflight, evidence-backed completion, and independent review. Resolve it through the current skill registry, not a fixed version path. The OPS choices below replace conflicting setup, ledger, testing, review, and handoff defaults; current user and repository instructions remain authoritative. Do not start the upstream workflow separately or import its helper scripts before deciding whether their side effects fit this workflow.

Announce that you are using `custom-skills:executing-plans`. Execute the authorized work through completion; do not stop every three tasks or ask Jackson to settle routine engineering choices.

## Recover and preflight

Read the plan and actual spec/accepted brief, root and target-repository instructions, relevant Bible contracts, and current task evidence. Resolve contradictions against the accepted scope and actual code; record meaningful decisions and their consequences in the existing work record. Honor explicit plan-only/review stops and ask only for unresolved product/taste choices, genuine scope changes, or missing required authority. Continue independent work when one action is blocked.

Before resuming after a handoff or context loss, compare the recorded task state, current source, exact commits, checkout/base, and applicable test/review evidence. Do not redo a task solely because its work fell out of context. Do not treat a status label or commit alone as proof of the complete request.

For report-driven work, load `ops-bug-pm`; the protected tracker remains authoritative for ownership and delivery, with the existing handoff carrying supporting detail. Do not create an SDD ledger or competing status file. For other work, record progress, decisions, evidence, and next action in the existing plan. An inherited scratch ledger may provide evidence to reconcile, not a reason to maintain duplicate authorities. Upstream workspace/ledger helpers are optional only when compatible with the chosen record; never run them automatically.

Reuse a suitable free checkout and follow current OPS isolation/branch rules; do not switch a sibling's branch or stage their WIP. Preflight shared interfaces and dependencies before editing. Planning guidance comes from `custom-skills:writing-plans`; do not recursively replan a sound plan.

## Implement and verify

Load the plan's relevant skills and any newly applicable domain guidance. For UI, use `custom-skills:ops-design`, `ops-design-system/project/DESIGN.md`, and actual surface tokens; mobile also uses `mobile/MOBILE.md` and its implementation token source. For motion, load `animation-studio:animation-architect` before the platform skill. For product copy, use `ops-copywriter:ops-copywriter`. Resolve missing tokens from canonical sources rather than asking Jackson to pick technical values. Inspect rendered behavior and run `custom-skills:audit-design-system` for UI changes.

For each meaningful deliverable:
1. Confirm scope, owner, inputs/outputs, and observable acceptance. Make the smallest coherent root-cause change that fully satisfies the request.
2. Use `superpowers:test-driven-development` for substantive behavior changes where applicable: prove the failure, repair the cause, and prove the behavior plus directly affected regressions. A deliberate red reproduction is not a failed repair. Low-impact reversible edits need proportionate verification, not contrived tests.
3. Run required checks, read their actual results, and compare expected behavior. Reuse evidence only while scope, implementation, dependencies, and environment still support it. Broaden or repeat tests only for a named unresolved risk or invalidated evidence; do not run the entire suite after every small change by default.
4. Update affected Bible documentation, commit coherent verified changes under OPS staging rules, and record exact evidence and the next action with the task. Use `superpowers:verification-before-completion` before claiming completion.

On unexpected failure, distinguish product, harness, environment, and known baseline. Use `superpowers:systematic-debugging` and change the probe based on evidence. After two unsuccessful attempts on the same condition, stop that approach and record a specific diagnosis and distinguishing next probe before retrying. Do not weaken assertions, rerun unchanged broad batches, or hand routine debugging back to Jackson.

Follow current OPS disk/seed/cleanup rules and one shared native build/test lane; preflight diagnostic syntax and fixture setup before costly builds. Preserve another session's output. Delegate only within current authorization and useful capacity, with one bounded assignment per worker; preserve explicit model choices and never enable paid fallback.

## Review, integrate, and finish

Use independent review for material risky changes and every required integration gate. Reuse applicable independent review and focus follow-up review on changed behavior/contracts. Do not mandate a new reviewer per task, the most expensive model for every review, or a second complete review without a specific risk. If required independent review is unavailable, retain that limitation; do not relabel author self-review as independent proof.

Resolve all in-scope findings, including minor correctness or design defects, before calling the work complete. Reject unsupported findings with evidence; keep genuinely separate feature requests out of the batch. No automatic minor-deferral policy, arbitrary one-fix-pass ceiling, or blanket ban on re-review applies. Re-review when a changed risk warrants it; otherwise use focused proof and the existing review.

Follow the current repository contract for local integration; a finishing-skill menu creates no new approval requirement or release authority. Keep implementation, review, local integration, release, and affected-flow verification distinct. For reports, free worker capacity only through the guarded contract while retaining the named PM/release owner and next action. Never equate local tests with a released build or installed-phone proof.

Prepare the concrete release/action before requesting missing approval. Honor existing exact approval without asking again; pushes, deployment, production migration, provider/business-state changes, device installation, and App Store steps remain gated. Reconcile the authoritative result of a timed-out external action before retrying.

Preserve durable handoff and cited proof; clean only your own disposable output under OPS rules. Git history does not replace release evidence or pending verification. Report the changed behavior, actual proof, remaining limitations/blockers and named next actions in plain English. Keep routine engineering decisions in the work record rather than making Jackson review an exhaustive technical ledger.
