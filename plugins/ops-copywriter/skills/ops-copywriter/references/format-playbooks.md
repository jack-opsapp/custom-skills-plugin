# OPS Format Playbooks

Detailed templates and guidance for every copy format. Each playbook includes structure, word counts, tone notes, and OPS-specific rules.

> **Register note:** short formats below use the terse OPS voice from `brand-voice-bible.md`. Long-form formats (the Long-Form section at the bottom, email sequences, and longer social captions) keep that foundation and are written by Sam Parr's copywriting guide in `blog-voice-sam-parr.md`.

---

## Landing Page Copy

### Hero Section
- **Headline:** 5-10 words. ALL CAPS. Bold claim or direct benefit. Must pass the truck radio test.
- **Subheadline:** 1-2 sentences. Expands on the headline with specificity. Mixed case.
- **Trust line:** Friction removers. Live example: "Get started for free · No credit card · No training required". Only use a rating or number the live site or App Store currently shows.
- **Primary CTA:** 3-5 words. Action-oriented.
- **Founder quote (optional):** 2-3 sentences with credential + origin story.

**Template:**
```
[HEADLINE - BOLD CLAIM ABOUT THE READER'S PROBLEM OR BENEFIT]

[Subheadline that expands with specifics - who it's for, what it does, why it's different.]

[Trust line: Get started for free · No credit card · No training required]

[CTA Button]
```

### Pain Section
- **Section headline:** States the problem in the reader's language. ALL CAPS.
- **2-3 pain cards:** Each with a label, 3-5 bullet points of specific frustrations, and a "For:" line identifying who feels this.
- **Resolution statement:** One sentence bridging to the solution.

**Tone:** Empathetic, not condescending. Mirror back their exact frustrations.

### Solution Section
- **Section headline:** Positions OPS as the credible answer. ALL CAPS.
- **3-4 feature blocks:** Each with a bold label, 1-2 sentence description of what it does, and a "Why:" explanation of why it matters.

**Key rule:** Lead with the outcome, not the feature. "A schedule your crew actually reads" not "Calendar feature."

### Social Proof Section
- **Section headline:** Implies quality through behavior. ALL CAPS.
- **3-5 testimonials:** Real quotes with name, trade, and location.

**Key rule:** Choose testimonials that address different objections (switching cost, ease of use, crew adoption, ROI).

### Pricing Section
- **Section headline:** Removes friction. ALL CAPS.
- **Subheadline:** Addresses the biggest pricing objection (commitment, hidden fees).
- **Tier cards:** Each with name, price, crew size, and "Best for:" description. Take every price from the live plans page (ops-site `src/app/plans/`), never from memory.

**Key rule:** All plans include the same features. Pricing is based on crew size only. This is a differentiator - highlight it. Never write a competitor price comparison unless it's supplied for the job (the Jobber comparison is under revision; see `ops-software-bible/14_FEATURE_POSITIONING.md`).

### FAQ Section
- **Section headline:** Conversational. ALL CAPS.
- **5-8 Q&As:** Written as real questions real people ask.

**Tone:** The most conversational section. Use the Anti-Pitch framework. Disarming honesty.

### Closing CTA
- **Headline:** Emotional. Working-class pride. ALL CAPS.
- **Subheadline:** Bridge from emotion to action. 1 sentence.
- **CTA button + trust line.**

---

## App Store Copy

### Title (30 chars max)
- Format: "OPS - [Core Benefit]"
- Example: "OPS - Job Management"

### Subtitle (30 chars max)
- The "for who": "Built for Trades"

### Description (4000 chars max)
Structure:
1. **Opening line** (most important - visible before "more"): Core value prop in one sentence.
2. **Feature blocks** (4-5): Each with emoji-free header and 3-4 bullet points.
3. **Closing line**: Origin story one-liner.

**Tone:** Professional but warm. Benefit-led. Scannable. No marketing hype.

**Key rules:**
- No emojis in headers (Apple editorial preference)
- Use bullet points (easy to scan)
- Lead each section with the benefit, not the feature name
- Include keywords naturally (job management, crew scheduling, field service, trades)
- Never call the audience "contractors" in the visible listing. They're subtrades, crews, owner-operators, the trades.

### Keywords (100 chars)
- Focus on: job management, crew scheduling, contractor app, field service, project management, trades
- This hidden field is search matching, not copy. It may carry "contractor app" because owners type it into search. It must never appear in the visible title, subtitle, description or screenshots.
- Don't waste on: brand name, category name, or common words

### Screenshots
- Captions should be 3-5 word benefit statements
- Examples: "See your jobs at a glance" / "Schedule in seconds" / "Your crew stays synced"

---

## Ad Copy

### Facebook/Instagram Ads

**Format A: The Story Ad**
```
[Hook - 1 line that stops the scroll]

[2-3 sentences of story/proof]

[CTA with link]
```
- Word count: 50-125 words
- Hook must work in the first 125 characters (before "...more")

**Format B: The Direct Ad**
```
[Bold claim or question]
[3-4 bullet points of benefits]
[CTA]
```
- Word count: 40-80 words

**Format C: The Testimonial Ad**
```
"[Customer quote]"
- [Name], [Trade], [Location]

[1 sentence bridge to CTA]
[CTA]
```

**OPS ad rules:**
- No stock photos. Real job sites, real crews, real screens.
- Headline on image: 5-7 words max.
- Text on image: minimal. Let the visual do the work.
- Always include "Free to start" or "No credit card" somewhere.

### Google Search Ads

Sentence case (only OPS in capitals), no exclamation points, no emoji. Every number and every promise must be a sourced brand fact. Ads that run through the live Google Ads engine follow its writing rules (ops-web repo, `docs/ads/engine-routine.md` on main, which defers to its own voice brief and brand facts).

**Headline 1 (30 chars):** Core benefit - "Job management for the trades"
**Headline 2 (30 chars):** Differentiator - "No training required"
**Headline 3 (30 chars):** Origin - "Built by trades, for trades"
**Description (90 chars):** "Built by an owner-operator. Simple enough your crew uses it day one. Start free."

### YouTube Pre-Roll (Script Framework)

**:06 Bumper:**
"Still coordinating your crew through group texts? There's a better way. OPS."

**:15 Non-skip:**
"[Problem in 3 sec]. [What OPS does in 5 sec]. [CTA in 3 sec]. [Logo + URL in 4 sec]."

**:30 Skip:**
"[Hook - 5 sec]. [Story/proof - 15 sec]. [What OPS does - 5 sec]. [CTA - 5 sec]."

---

## Email Copy

### Welcome Email (Post-signup)
- Subject: lowercase, personal ("welcome to OPS" or "you're in")
- Body: 3-5 short paragraphs
  1. What they just got access to (1 sentence)
  2. One thing to do first (specific, with link)
  3. What to expect from these emails (set expectations)
  4. Founder sign-off (personal)

### Activation Email (Haven't used key feature)
- Subject: Addresses the behavior ("haven't created your first job yet?")
- Body:
  1. Acknowledge they're busy (1 sentence)
  2. Show the one thing they should try (with screenshot or GIF)
  3. How long it takes ("60 seconds")
  4. CTA to do the thing

### Re-engagement Email (Gone cold)
- Subject: honest and direct ("did OPS not work for you?")
- Body:
  1. Be real about what probably happened
  2. What's new since they left (if anything)
  3. Low-pressure CTA ("no hard feelings if it's not for you")
  4. Option to tell you what went wrong

**Email rules:**
- Sender: set by the email system, not by the copy. Product and lifecycle mail goes out as OPS Dispatch, the newsletter as OPS Field Notes, auth mail as OPS Gate (`ops-software-bible/13_EMAIL_SYSTEM.md` § Sender Identities). Write in the founder's voice anyway: first person, personal, direct.
- No templates that look like marketing. Plain-text feel, even when the template renders HTML.
- No images in body (they don't load on many clients)
- 150-250 words max
- One CTA per email
- P.S. lines work well for secondary message

---

## Social Media

### LinkedIn
- **Tone:** Professional but real. Founder voice. Industry insights.
- **Format:** Text posts. 1-3 short paragraphs. Line breaks for readability.
- **Topics:** Lessons from building OPS, trade industry observations, real customer stories (anonymized if needed), "what I learned" posts
- **Never:** Corporate speak, motivational cliches, "I'm humbled to announce"

### Instagram
- **Tone:** Visual-first. Casual. Behind-the-scenes.
- **Captions:** Short. 1-3 sentences + CTA.
- **Content types:** App screenshots, job site photos, before/after, short video demos, founder updates
- **Stories:** Product tips, polls, Q&A
- **Reels:** 15-30 sec how-to clips, customer reactions, "watch this" demos

### Facebook
- **Tone:** Between LinkedIn and Instagram. Community-oriented.
- **Format:** Mix of link posts, photo posts, and text-only.
- **Best performing:** Customer stories, relatable trade humor, product updates

**Social rules across all platforms:**
- Post as the founder, not "the brand"
- Respond to every comment
- Never automate the voice
- No emoji, in captions or anywhere else
- Hashtags: 3-5 max on Instagram, 0 on LinkedIn, 0 on Facebook

---

## Push Notifications

- **Max length:** 50 characters (the shorter the better)
- **Tone:** Useful, not promotional. Like a text from a helpful coworker.
- **Always actionable:** Tapping the notification should take you to exactly where you need to be.

**Templates:**
- Schedule update: "Tomorrow's schedule is ready"
- Task assigned: "New task on [Project Name]"
- Photo added: "[Name] added photos to [Project]"
- Status change: "[Project Name] marked as complete"

**Never:**
- Marketing in push notifications
- "Hey!" or fake-casual openers
- Urgency that doesn't exist ("Don't miss out!")

---

## In-App / Onboarding Copy

Product copy follows the design system's voice rules (`ops-design-system/project/DESIGN.md` §2; iOS also `mobile/MOBILE.md` §10). Say "you", never "we". Sentence case for content, UPPERCASE for titles, headers, buttons and badges. No emoji, no exclamation points, no coaching language.

### Empty States
Show the zero, name what is empty, and offer the action only when the user can resolve it:
1. The value: `$0`, `0`, `0%` or `—`
2. A `//` label that says what is empty
3. An optional button with the action verb

**Example:** `0` / `// NO JOBS SCHEDULED` / [NEW JOB]
**Not:** "No jobs yet. Tap + to create your first project." or "You don't have any jobs yet!"

### Tooltips / Onboarding Hints
- 1 sentence max. Say what the thing is for; the UI shows how
- Instructional micro-text goes in brackets: `[DRAG TO REORDER]`
- Example: "Every active project lands on the job board."

### Error Messages
- Name what failed, then give the next action, in one line. Never blame the user
- Format: `// ERROR — [WHAT FAILED]`, then the fix or [RETRY]. System state uses `SYS ::`

**Example:** `// ERROR — UPLOAD FAILED` [RETRY] · `SYS :: SYNC FAILED · 08:42`
**Not:** "Oops! Something went wrong." or "Error 4012: Request failed due to network timeout."

### Confirmation Dialogs
- State the consequence plainly. The primary button is the action verb, never "OK"

**Example:** `DELETE PROJECT` / `DESTRUCTIVE. NO UNDO.` [DELETE] [CANCEL]
**Not:** "Are you sure you want to proceed with this action?" [OK] [Cancel]

### Status Confirmations
**Example:** `SENT · INV-00284 · 08:42`
**Not:** "Your invoice was sent!"

---

## Long-Form: Journal Posts, Email Sequences, Landing-Page Long Copy

**How to write it:** `blog-voice-sam-parr.md`, required reading before the first word. Headline first: plain English, 3-10 words, says what the piece is about. Write 25 and let readers pick. Description second. Then the draft, the cold edit and the cut. Grade 7-8 words, sentences of about 25 words or fewer, paragraphs of two to four sentences, few adverbs, no padding.

**OPS Journal posts** (`opsapp.co/journal`): the journal has its own brief. Before any journal work, read `docs/journal/voice/ops-journal-brief.md` and `docs/journal/voice/ops-product-facts.md` in the ops-web repo on main (`git show main:<path>`). The brief governs the shape: title, subtitle, teaser, summary, meta title, 1,000-1,400-word body, FAQs. The product facts are the only OPS claims a post may make.

**Carry-over rules:** no exclamation points, no corporate jargon, never "contractor" for the audience, never "AI" as a lead claim about OPS (talking about the AI industry in the third person is fine), no invented features, no prices.
