---
name: write-prd
description: Use when writing or reviewing a Product Requirements Document (PRD) — turning a problem or brief into goals, user stories, and testable acceptance criteria. Triggers include "write a PRD", "spec this feature", "acceptance criteria", "user stories", "define scope".
version: 0.1.0
# Model-facing craft skill (roles auto-invoke it); hidden from the / menu.
user-invocable: false
---

# Write a PRD

A PRD says *what* to build and *why*, precisely enough that engineering can design
it and QA can test it. It does not prescribe *how*.

## Structure

1. **Context** — one paragraph: the problem and who has it. Link the brief.
2. **Goals / Non-goals** — bullet lists. Non-goals prevent scope creep; write them.
3. **User stories** — `As a <user>, I want <capability>, so that <value>.`
   Group by user type. Keep each story independently shippable where possible.
4. **Acceptance criteria** — under each story, one or more:
   `Given <context>, When <action>, Then <observable result>.`
   Every criterion must be objectively verifiable — no "works well", "fast enough".
5. **Prioritization** — MoSCoW: **Must** (ship-blocking), **Should**, **Could**,
   **Won't** (this iteration).
6. **Open questions** — decisions still needed, and who owns each.

## Rules of thumb

- If a criterion can't be turned into a pass/fail test, rewrite it.
- Prefer a small set of Must-haves done well over a long wish list.
- State assumptions explicitly; don't bury them in prose.
- Numbers beat adjectives: "p95 < 300ms" not "responsive".

## Smell test

A good PRD lets QA write the test plan and the tech lead start the design without
asking you what you meant.
