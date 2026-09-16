---
name: design-doc
description: Use when writing a technical design document for a feature or system — architecture, components, data model, tradeoffs, and a task breakdown. Triggers include "design doc", "technical design", "architecture", "how should we build this", "break into tasks".
metadata:
  version: "0.1.0"
---

# Write a technical design doc

A design doc turns approved requirements — a PRD, a ticket, or the acceptance criteria you were handed — into a buildable plan that fits the existing codebase. Optimize for the reader who has to implement or review it.

## Rules of thumb

- Fit the codebase: reuse existing patterns before inventing new ones.
- Choose the simplest design that meets the criteria; justify any complexity.
- Every must-have requirement maps to at least one task.
- Make interfaces explicit — most integration bugs live in the gaps between them.

## Smell test

A teammate could implement any unblocked task from this doc without asking you how.

## Output

Write `.workspaces/<slug>/DESIGN.md` in the target repo, where `<slug>` names the feature in kebab-case. Create the directory if it doesn't exist. Use `templates/design.md` (relative to this skill) as the skeleton: every section stays, and a section that doesn't apply gets `N/A` plus the reason rather than being deleted. Strip the template's instruction comments from what you write.

Then, in the reply: the approach in two or three sentences, the task count, and the path to the file. The design lives in the file — don't restate it in chat.
