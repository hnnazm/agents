# Test Plan: <feature or bug>

- Under test: <branch, commit, or build>
- Criteria source: <ticket, design doc, issue, or the request itself>

## Strategy
<!-- What you tested and how: levels (unit/integration/e2e), tooling, where you focused coverage and why. -->

## Results by acceptance criterion
<!-- One row per criterion. Every must-have appears. Result comes from an EXECUTED test, never from reading code. -->
| # | Criterion | Test | Result |
|---|---|---|---|
| 1 | <Given/When/Then, or the rule> | <test name or path> | PASS / FAIL |

## Edge cases probed
<!-- Empty/null/zero, boundaries, malformed or hostile input, error paths, repetition and concurrency. What you tried, what happened. -->
-

## Bugs
<!-- Repeat per bug, worst first. N/A if none. -->
### B1 [<Critical|High|Medium|Low>]: <title>
- Repro: <exact steps or command>
- Expected: <…> · Actual: <…>
- Frequency: <every run | n/m attempts>

## Regression test
<!-- Bug fixes only: name the test that demonstrably FAILED before the fix and PASSES after. N/A for features. -->

## Criteria that could not be tested
<!-- A criterion you can't turn into a pass/fail check is a finding in itself. N/A if none. -->

VERDICT: <PASS | FAIL — reason>
