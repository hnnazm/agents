<!-- These sections append BELOW an existing triage document if there is one; keep everything already in the file. Writing standalone, start from the context block, then continue. -->

## Context
<!-- Standalone only — skip if triage already recorded it above. Symptom, exact input/action, expected vs actual, redacted error text, version, environment, frequency. -->

## Investigation
<!-- The hypothesis journal. One row per iteration; the kill condition is named BEFORE the experiment runs. -->
| # | Mechanism hypothesis | Would be false if | Cheapest discriminating experiment | Result / eliminated space |
|---|---|---|---|---|
| 1 | | | | |

## Evidence state
- Observability: <report | captured event/trace | replayable>
- Repeatability: <once | intermittent, n/m | on demand>
- Reduction: <original | smaller | 1-minimal>
- Automation: <manual | scripted predicate | failing test>
- Provenance: <unknown | bounded window | bisected to <change>> <!-- N/A if not a regression -->

## Confirmed cause
<!-- Needs all three. If any is missing, retitle this section "Unconfirmed hypothesis" and say what is absent. -->
- Defect: `<file:line>` or `<config/data key>` — <the wrong code, config, or data transition>
- Chain: defect → infection (<first wrong state>) → propagation (<how it travelled>) → failure (<observed>)
- Counterfactual: <the isolated add/remove that flipped the outcome — or the substitute used (replay, natural experiment, converging observations) and its confidence limitation>
- Exact shape: <why this error/value/frequency, and why the IS-NOT cases stayed healthy>

## Fix & verification
- Level: <fix at the defect | mitigation — with cost and follow-up>
- Change: `<file:line>` — <what changed>
- Regression test: <name — failed before the fix for the right reason, passes after>
- Checks: <minimized repro passes · original reported case passes · suite no worse than baseline> <!-- mark inapplicable ones with a reason -->
- Intermittents only: <pre/post rate, samples, confidence target>

## Open items
<!-- Nearby occurrences of the same defect class, follow-up work, instrumentation left in place and why, remaining uncertainty. N/A if none. -->
