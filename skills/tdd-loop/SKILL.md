---
name: tdd-loop
description: Use when implementing a feature or fix test-first — the red/green/refactor discipline. Triggers include "TDD", "test-driven", "write the test first", "add tests for", or any task with clear acceptance criteria to satisfy.
metadata:
  version: "0.2.0"
---

# The TDD loop

Build in small, verified increments. Each cycle is: **Red → Green → Refactor.**

## The loop

1. **Red** — before writing each test, announce it in exactly this shape — bold title, then the description on its own line:

   ```
   **empty cart returns zero total**
   Guards the sum() seed against an empty list, which would otherwise fall through to a null total.
   ```

   The title states the behavior asserted, in the same words the test will be named after; the sentence below it names the failure the test catches. Say it first, then write it: the announcement is a cheap check that the test has a reason to exist, and if you can't state the failure it catches, you're about to write a tautology or a duplicate. Then write the smallest failing test that expresses the next bit of required behavior (straight from an acceptance criterion). Run it; watch it fail for the *right* reason. A test that passes the moment you write it is telling you something — either it asserts nothing, or an earlier slice already covered it. Find out which: break the code it should be guarding and confirm the test fails. If it does, keep it as a regression guard; if it doesn't, it's dead weight.
2. **Green** — write the minimum code to make that test pass. No extra features, no speculative generality. Run the suite; get to green.
3. **Refactor** — with tests green, clean up: remove duplication, improve names, simplify. Re-run the suite after each change; it must stay green. Behavior changes belong in step 2 and cleanups in step 3 — never the same edit, or a later bisect can't tell which one broke things.
4. Repeat for the next slice until the task's acceptance criteria are all covered.

**For a bug fix**, the red step is the reproduction: write the test that fails *because of the bug*, confirm it fails for that reason, then fix. That test is the regression test QA will look for.

## Rules of thumb

- One behavior per test; name tests for the behavior, not the method.
- Keep steps tiny — minutes, not hours, between green bars.
- Cover the unhappy paths too: empty, boundary, error, and concurrent inputs.
- If a test is hard to write, that's a design signal — reconsider the interface.

## Anti-patterns

- **Implementation-coupled**: mocks internal collaborators, tests private methods, or verifies through a side channel (querying the database instead of using the interface). The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does (`expect(add(a, b)).toBe(a + b)`, a snapshot derived by hand the same way, a constant asserted equal to itself), so it passes by construction and can never disagree with the code. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Horizontal slicing**: writing all tests first, then all implementation. Bulk tests verify *imagined* behavior — you pin down the shape of the code before you understand it, and the tests go insensitive to real changes. The tell: writing tests feels like design work. Work in **vertical slices** instead — one test → one implementation → repeat, each test a **tracer bullet** that responds to what the last cycle taught you.

## When strict TDD doesn't fit

For exploratory spikes, prototype first, then backfill tests before the code is considered done. Code without tests is not done.

## Output

This skill writes no `.workspaces/` document — the tests and the code they drove are the artifact. Report the cycles completed, the behaviors now covered, and the suite's state.
