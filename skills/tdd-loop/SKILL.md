---
name: tdd-loop
description: Use when implementing a feature or fix test-first — the red/green/refactor discipline. Triggers include "TDD", "test-driven", "write the test first", "add tests for", or any task with clear acceptance criteria to satisfy.
version: 0.1.0
# Model-facing craft skill (roles auto-invoke it); hidden from the / menu.
user-invocable: false
---

# The TDD loop

Build in small, verified increments. Each cycle is: **Red → Green → Refactor.**

## The loop

1. **Red** — write the smallest failing test that expresses the next bit of
   required behavior (straight from an acceptance criterion). Run it; watch it
   fail for the *right* reason. A test that passes immediately tested nothing.
2. **Green** — write the minimum code to make that test pass. No extra features,
   no speculative generality. Run the suite; get to green.
3. **Refactor** — with tests green, clean up: remove duplication, improve names,
   simplify. Re-run the suite after each change; it must stay green.
4. Repeat for the next slice until the task's acceptance criteria are all covered.

## Rules of thumb

- One behavior per test; name tests for the behavior, not the method.
- Keep steps tiny — minutes, not hours, between green bars.
- Cover the unhappy paths too: empty, boundary, error, and concurrent inputs.
- Never refactor and change behavior in the same step.
- If a test is hard to write, that's a design signal — reconsider the interface.

## When strict TDD doesn't fit

For exploratory spikes, prototype first, then backfill tests before the code is
considered done. Code without tests is not done.
