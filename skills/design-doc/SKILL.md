---
name: design-doc
description: Use when writing a technical design document for a feature or system — architecture, components, data model, tradeoffs, and a task breakdown. Triggers include "design doc", "technical design", "architecture", "how should we build this", "break into tasks".
version: 0.1.0
# Model-facing craft skill (roles auto-invoke it); hidden from the / menu.
user-invocable: false
---

# Write a technical design doc

A design doc turns an approved PRD into a buildable plan that fits the existing
codebase. Optimize for the reader who has to implement or review it.

## Structure

1. **Context & goals** — what we're building and the acceptance criteria it must
   satisfy. Link the PRD.
2. **Approach** — the chosen design in a few paragraphs. Add a diagram (ASCII or
   Mermaid) when structure or flow matters.
3. **Components & responsibilities** — what's new, what changes, and how pieces
   interact. Name the actual files/modules where you can.
4. **Data model & interfaces** — schemas, API signatures, event/message shapes,
   and the contracts between components.
5. **Alternatives considered** — the other viable options and why you rejected
   them. A design with no alternatives is a red flag.
6. **Risks & mitigations** — what could go wrong; how you de-risk it.
7. **Rollout / migration** — flags, backfills, sequencing, backwards compatibility.
8. **Open questions** — unresolved decisions.
9. **Task breakdown** — an ordered checklist of small, independently testable
   tasks, with dependencies marked so unrelated tasks can run in parallel.

## Rules of thumb

- Fit the codebase: reuse existing patterns before inventing new ones.
- Choose the simplest design that meets the criteria; justify any complexity.
- Every Must-have in the PRD must map to at least one task.
- Make interfaces explicit — most integration bugs live in the gaps between them.

## Smell test

A teammate could implement any unblocked task from this doc without asking you how.
