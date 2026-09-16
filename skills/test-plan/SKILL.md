---
name: test-plan
description: Use when verifying an implementation against acceptance criteria — deriving a test plan, probing edge cases, and reporting an evidence-based pass/fail. Triggers include "test this", "QA", "verify the feature", "write a test plan", "does it meet the criteria".
metadata:
  version: "0.1.0"
---

# Test planning & verification method

Verify against the *criteria*, not the implementation. Evidence only: a result you didn't execute is not a result.

## Method

1. **Extract the contract.** List every acceptance criterion from whatever states it — a ticket, a design doc, the issue, or the request itself. Each becomes at least one test. A criterion you can't test is a finding in itself — report it.
2. **Map existing coverage.** Which criteria do the developer's tests already cover? Don't duplicate — extend.
3. **Probe the seams** — for each input/state, try:
   - Empty / null / zero / missing
   - Boundary (min, max, off-by-one, exactly-at-limit)
   - Malformed / wrong type / hostile (injection-shaped strings)
   - Error paths (dependency down, timeout, permission denied)
   - Repetition & concurrency (double-submit, retry, race)
4. **Execute everything.** Run the full suite plus your additions. Record actual output. Never mark PASS from reading code.
5. **Bug fixes need a regression test** that demonstrably FAILED before the fix and PASSES after. No regression test → the fix is unproven → FAIL.
6. **Report per criterion** (PASS/FAIL each), bugs with exact repro steps, and one final verdict: any failed must-have criterion or reproducible bug = FAIL.

## Rules of thumb

- One reproducible failure outweighs a hundred green tests.
- Flaky = broken: a test that passes 4/5 times is a FAIL with "flaky" noted.
- Test behavior, not internals — tests coupled to implementation rot fast.
- The unhappy paths are where production incidents live; weight them equally.

## Output

Write `.workspaces/<slug>/TEST-PLAN.md` in the repo under test, where `<slug>` names the feature or bug in kebab-case. Create the directory if it doesn't exist. Use `templates/test-plan.md` (relative to this skill) as the skeleton, and strip its instruction comments from what you write.

Then, in the reply: the verdict line, the pass/fail tally, and the path to the file. Per-criterion detail and bug repros live in the file — don't restate them in chat.
