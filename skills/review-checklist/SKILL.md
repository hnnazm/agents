---
name: review-checklist
description: Use when reviewing a code diff — a systematic pass for correctness, contract adherence, and simplicity with a clear approve/request-changes outcome. Triggers include "review this code", "review the diff/PR", "check my changes".
version: 0.1.0
# Model-facing craft skill (roles auto-invoke it); hidden from the / menu.
user-invocable: false
---

# Code review method

Review the diff against the design and acceptance criteria. Report; never edit.

## Method

1. **Read the contract first** — design doc + acceptance criteria — then the
   diff. You can't judge correctness without knowing intent.
2. **Correctness pass** (must-fix territory):
   - Does the code do what the criteria say? Check each criterion against the diff.
   - Edge cases: null/empty, boundaries, error paths, concurrent access.
   - Resource handling: leaks, unclosed handles, missing cleanup on error paths.
   - State & invariants: can any path leave data inconsistent or lose it?
   - Breaking changes: callers of changed signatures/behavior all updated?
3. **Contract pass:**
   - Matches the design doc? Deviations are findings unless justified.
   - Tests exist and actually assert the behavior (not just "runs without error")?
4. **Simplicity pass** (should-fix territory):
   - Could this be less code? Duplication of something that already exists?
   - Names say what things are; comments say why, not what.
   - Matches surrounding conventions — style, structure, idiom.
   - No speculative generality, dead code, or unrelated drive-by changes.
5. **Classify precisely.** Must-fix = incorrect, insecure, loses data, leaks a
   resource (connections, handles, memory — leaks are correctness, not polish),
   or misses a criterion — each with `file:line` and *why*. Should-fix = worth
   doing, not blocking. Nice-to-have = optional. Zero must-fix = PASS (approve);
   any must-fix = FAIL (request changes). Before reporting, strip any template
   instruction comments from your output.

## Rules of thumb

- Every must-fix needs a line reference and a reason; "I don't like it" is not
  a category.
- Review what the code does, not what the description claims it does.
- Prefer removing complexity over adding it — flag additions that buy nothing.
- Don't block on style the codebase itself is inconsistent about.
