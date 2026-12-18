---
name: tutorial-copywriter
description: This skill should be used when writing tutorial tooltip text, crafting onboarding button labels, writing completion screen copy, creating empty state guidance, writing tutorial error messages, writing swipe or gesture hint text, or generating any text content for onboarding tutorials.
---

# Tutorial Copywriter

## Purpose

Write all text content for onboarding tutorials — tooltips, buttons, celebrations, error recovery, empty states, and gesture hints. Every string the user reads during a tutorial flow is authored using this skill.

**Announce at start:** "I'm using the tutorial-copywriter skill to write tutorial copy."

**Workflow position:**
```
flow-architect  →  tutorial-copywriter  →  tutorial-ux-design  →  implementation
```

## When to Use

- Writing tooltip headlines and descriptions for tutorial phases
- Choosing button labels for continue, skip, and action buttons
- Writing celebration/completion screen copy
- Writing empty state guidance text
- Writing error and recovery messages within tutorials
- Writing gesture hint text (swipe, drag, pinch instructions)
- Reviewing or editing existing tutorial copy

**NOT for:** Designing flow structure or phase sequences (use `flow-architect`). Marketing copy, app store descriptions, or website text (use `ops-copywriter:ops-copywriter`, which CLAUDE.md also requires for every OPS user-facing string, so load it alongside this skill for OPS tutorial copy). General UI labels outside of tutorials.

---

## Copy Principles

Follow these 10 rules for every piece of tutorial text. Violations of any rule require revision before delivery.

### Rule 1: Action Verbs First

Start every headline with a verb. The user should know what to do before finishing the first word.

- CORRECT: "Tap the + button to create a project"
- WRONG: "The + button is used to create new projects"
- WRONG: "Projects can be created by tapping +"

### Rule 2: 6-8 Words Per Headline Maximum

Tooltip headlines must be 6-8 words. Count them. If the headline exceeds 8 words, cut. No exceptions.

- CORRECT: "Create your first project" (5 words)
- CORRECT: "Drag the project to accepted" (6 words)
- WRONG: "Here you can create your very first project in the system" (11 words)

### Rule 3: 1-2 Lines Per Description Maximum

Tooltip descriptions support the headline with context. Maximum 2 lines of text at the tooltip's display width (approximately 40-50 characters per line). If it takes more than 2 lines, the description is too long.

### Rule 4: No Jargon

Write at a 5th-8th grade reading level. Field crews, not software engineers, are the audience. Avoid technical terms, acronyms without explanation, and abstract business language.

- CORRECT: "See all your jobs for the week"
- WRONG: "View your aggregated project pipeline"
- WRONG: "Access the CRUD interface for tasks"

### Rule 5: Encouraging But Not Patronizing

Save celebration language for real milestones. Do not praise trivial actions.

- CORRECT after completing a form: "PROJECT CREATED. It's on your job board."
- WRONG after tapping a button: "Great job tapping that button!"
- WRONG after reading a tooltip: "You're doing amazing!"

Reserve acknowledgment for: completing a multi-step form, finishing a section of the tutorial, completing the entire tutorial. For OPS, acknowledge by stating the result. Never use praise words ("Nice work," "Well done"): DESIGN.md §14 bans coaching language.

### Rule 6: Platform Tone

Adjust formality slightly by platform:

| Platform | Verb | Tone |
|----------|------|------|
| iOS | "Tap" | Slightly formal, concise, Apple-style |
| Web | "Click" or "Tap" (touch devices) | Slightly casual, conversational |

iOS copy should feel like Apple's onboarding — clean, minimal, precise. Web copy can be slightly warmer and more conversational.

### Rule 7: Present Tense, Imperative Mood

Every instruction uses present tense and imperative mood. No future tense ("You will see..."), no conditional ("You could tap..."), no passive voice ("The button can be tapped...").

- CORRECT: "Tap the calendar tab"
- WRONG: "You'll want to tap the calendar tab"
- WRONG: "The calendar tab should be tapped"

### Rule 8: Specific Over Vague

Name the exact element, screen, or action. Avoid generic instructions.

- CORRECT: "Create your first project"
- WRONG: "Get started"
- CORRECT: "Swipe left to see next week"
- WRONG: "Navigate the calendar"

### Rule 9: Benefit-Oriented When Possible

When the phase is orientation (not action), explain the benefit rather than the mechanism.

- CORRECT: "See your schedule at a glance"
- WRONG: "View the calendar screen"
- CORRECT: "Track every job from bid to close"
- WRONG: "This is the project list"

### Rule 10: Consistent Terminology

Choose one term for each concept and use it throughout the entire tutorial. Do not alternate between synonyms.

| Concept | Choose ONE | Do NOT alternate with |
|---------|------------|----------------------|
| A unit of work | "project" | job, task, assignment, gig |
| A team member | "crew member" | worker, employee, team member, assignee |
| The main list | "job board" | project list, dashboard, home |
| A time entry | "schedule" | calendar, agenda, planner |

Document the chosen terms at the start of the copywriting process and reference them throughout.

---

## Copy Types

### Tooltip Headlines

**Pattern:** `[Verb] [object]` or `[Verb] [object] [context]`

| Example | Word Count | Phase Type |
|---------|------------|------------|
| "Create your first project" | 5 | Action |
| "Assign a crew member" | 4 | Action |
| "Drag to the accepted column" | 6 | Gesture |
| "Swipe to close the project" | 6 | Gesture |
| "Check your weekly schedule" | 5 | Orientation |
| "See every project in one place" | 6 | Orientation |
| "Set the project start date" | 6 | Form |
| "Add a client name" | 4 | Form |

### Tooltip Descriptions

**Pattern:** `[What it does] + [why it matters]`

Descriptions add context the headline cannot fit. They answer "so what?" for the user.

| Headline | Description |
|----------|-------------|
| "Create your first project" | "Projects organize your work by client and location." |
| "Assign a crew member" | "Crew members get notified and can track their assignments." |
| "Drag to the accepted column" | "Accepted projects show up on your schedule." |
| "Check your weekly schedule" | "See every assigned job for the week ahead." |
| "Set the project start date" | "Your crew will see this on their calendar." |
| "See every project in one place" | "The job board holds them from new lead to completed work." |

Rules for descriptions:
- First sentence: what the feature does (functional)
- Second sentence (optional): why it matters (benefit)
- Never repeat the headline in different words
- End with a period, not an exclamation point

### Continue Button Labels

Default label is "Continue." Use phase-specific variants only when the context calls for it.

| Label | When to Use |
|-------|-------------|
| "Continue" | Default. Most phases. Neutral progression. |
| "Next" | Sequential phases where the user is moving through a series. |
| "Got it" | After an explanation or orientation phase. Signals understanding. |
| "Get started" | Final phase before the user enters the real app. Energy and momentum. |
| "Done" | Completion screen. The tutorial is over. |
| "Try it" | Before an action phase. Invites the user to perform the action. |
| "See how" | Before a demonstration phase. Curiosity driver. |

Never use "OK" as a button label. It is ambiguous and lacks direction.

### Skip Labels

| Label | When to Use |
|-------|-------------|
| "Skip" | Default skip button. Neutral. Advances to the next phase. |
| "I know this" | Empowering variant. Use when the phase teaches a common pattern. |
| "Skip tutorial" | Full escape. Exits the entire tutorial. Place in the action bar, not the tooltip. |

Never use "Dismiss," "Close," or "Cancel" for skip actions — these imply error or accident.

### Celebration Copy

Celebration copy appears at milestone phases and at tutorial completion.

**Structure:** `[Acknowledgment] + [Stat or specific detail]`

#### By completion speed:

| Speed | Duration | Example |
|-------|----------|---------|
| Fast | <45 seconds | "DONE · 0:38. Now create your first real project." |
| Standard | 45-90 seconds | "DONE · 1:12. Now create your first real project." |
| Slow | >90 seconds | "DONE. Now create your first real project." |

#### By milestone:

| Milestone | Example |
|-----------|---------|
| First action completed | "PROJECT CREATED. It's on your job board." |
| Midpoint reached | "HALFWAY · 3 OF 6." |
| Tutorial complete | "THAT'S THE BASICS. Your job board is ready." |

Include a completion stat when available: "Completed in 38 seconds" or "3 of 3 features explored."

Never use: "Congratulations!" (too formal), "Yay!" (too juvenile), "You did it!" (patronizing for adults).

### Error and Recovery Copy

Tutorial errors include: feature failed to load, network issue during tutorial, state corruption, or the user got lost.

**Pattern:** `// ERROR — [WHAT FAILED]` + `[What to do]` (DESIGN.md §2: name the thing, offer the next action)

| Situation | Copy |
|-----------|------|
| Generic error | "// ERROR — STEP FAILED TO LOAD. Tap RETRY." |
| Network error | "SYS :: OFFLINE. Reconnect to continue." |
| Resuming after exit | "RESUME · STEP 3 OF 6" |
| State mismatch | "STEP RESET. Try it again." |

Rules:
- Never blame the user ("You did something wrong")
- Never use technical language ("Error 500," "State desynchronized")
- Always provide a clear next action
- Keep error copy to one sentence plus one action

### Empty State Guidance

Empty states appear on screens with no data. In OPS they are not mini-tutorials: show the zero, name what is empty, and offer the action as a button (DESIGN.md §2, MOBILE.md §10).

**Pattern:** `[Zero value]` + `// NO [ITEMS]` label + optional action button

| Screen | Copy |
|--------|------|
| Job Board (empty) | `0` · `// NO PROJECTS` · `[ NEW PROJECT ]` |
| Schedule (empty) | `—` · `// NO PROJECTS SCHEDULED` · `[ NEW PROJECT ]` |
| Crew list (empty) | `0` · `// NO CREW MEMBERS` · `[ INVITE CREW ]` |
| Expense list (empty) | `$0` · `// NO EXPENSES LOGGED` |

Rules:
- Show the zero: `0`, `$0`, `0%` or `—`
- The label names what is empty: uppercase, `//` prefix
- Add an action button only if the user can resolve the empty state from this screen
- No coaching sentence, no illustration, no emoji

### Gesture Hint Text

Text that accompanies animated gesture indicators (swipe arrows, drag hands, pinch circles).

| Gesture | Hint Text |
|---------|-----------|
| Swipe right | "Swipe right to accept" |
| Swipe left | "Swipe left to dismiss" |
| Drag | "Press and drag to move" |
| Pinch out | "Pinch to zoom in" |
| Pinch in | "Pinch to zoom out" |
| Long press | "Press and hold for options" |
| Pull down | "Pull down to refresh" |

Rules:
- Name the gesture first ("Swipe," "Press and drag," "Pinch")
- State the direction ("right," "left," "down")
- State the result ("to accept," "to move," "to zoom in")
- Maximum 5 words

---

## Copy Review Checklist

Run this checklist on every piece of tutorial copy before delivery:

1. [ ] Every headline starts with a verb
2. [ ] Every headline is 8 words or fewer
3. [ ] Every description is 2 lines or fewer
4. [ ] No jargon or acronyms without context
5. [ ] No passive voice in any instruction
6. [ ] Celebration copy is reserved for real milestones only
7. [ ] Terminology is consistent (same word for same concept throughout)
8. [ ] Button labels match the label conventions table (no "OK," no "Dismiss")

---

## Do's and Don'ts

| Do | Don't |
|----|-------|
| Start with a verb | Start with "This is" or "Here you can" |
| Name the specific element | Say "the button" when there are multiple buttons |
| Write at 5th-8th grade level | Use words like "aggregate," "leverage," "utilize" |
| Use present tense imperative | Use future tense ("You will see...") |
| Keep headlines to 6-8 words | Write headline sentences longer than 10 words |
| End descriptions with periods | End descriptions with exclamation points |
| Use "Tap" (iOS) or "Click" (web) | Use "Press" for tap actions (ambiguous) |
| Acknowledge milestones by stating the result | Praise any action ("Nice work," "Great job") |
| Provide a clear next action in errors | Blame the user or show error codes |
| Show the zero + `// NO [ITEMS]` in empty states | Write coaching sentences in empty states |
| Test copy by reading it aloud | Ship copy without reading it at natural speed |
| Match the app's existing terminology | Invent new terms for existing features |

---

## Tone Calibration Guide

Tutorial copy sits on a spectrum from formal to casual. Calibrate based on the app's brand, audience, and platform.

### The Spectrum

```
Formal ◄──────────────────────────────► Casual

Banking app    Enterprise SaaS    Consumer iOS    Social app    Game
"Review your    "View your        "Check your     "See what's   "Let's
 account        project           schedule"        happening"    gooo!"
 summary"       dashboard"
```

### OPS App Calibration

OPS tutorial copy is product copy: terse and tactical, quiet authority, never cheerleading (DESIGN.md §2 · VOICE & COPY). Plain words a crew lead would use, delivered like a status readout. The audience is trades business owners and their crews, not corporate executives.

- Headlines and buttons render UPPERCASE (Cake Mono). Descriptions stay sentence case.
- No exclamation points, no emoji, no "we" or "let's", no praise or coaching ("Nice work", "Great job").
- Errors: `// ERROR — [WHAT FAILED]` + the next action. Empty states: the zero + `// NO [ITEMS]`.

| Formal (too stiff) | OPS target | Casual (too loose) |
|--------------------|------------|-------------------|
| "Review your project portfolio" | "CHECK YOUR PROJECTS" | "Yo, here are your gigs" |
| "Navigate to the scheduling interface" | "SEE YOUR WEEK" | "Peep your calendar real quick" |
| "The system will process your submission" | "PROJECT LIVE" | "Boom! Nailed it!" |

### Adjusting for Different Apps

When writing for apps other than OPS, ask:
1. What is the audience's reading level? (Match it.)
2. Is the brand playful or serious? (Match it.)
3. What platform? (iOS slightly more formal, web slightly more casual.)
4. What do competitors' tutorials sound like? (Differentiate slightly — do not copy.)

Document the tone position at the start of the copywriting session and reference it throughout.
