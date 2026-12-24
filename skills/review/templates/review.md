# Code Review: <change>

- Reviewed: <diff reviewed — branch, MR number, commit range, or working tree>
- Depth: <standard | deep>
- Checked against: <design doc, acceptance criteria, MR description, or "stated intent only">
- Not covered: <what the review should have checked but couldn't, and why — "none" if complete>

<!-- Number findings F1, F2, … in one sequence across all sections, and keep each ID when a finding changes section. A finding with several locations lists them all in its heading. Evidence is "reproduced — <command and observed result>", "by reading — <what is still assumed>", or "by reading, unconfirmed — <what would confirm it>". List only options that genuinely differ; with a single sensible fix, keep option A and replace the Recommended line with "No real alternative: <why>". -->

## P0 — blocks the merge
<!-- Correctness, security, data loss, resource leaks, unmet criteria. Each: file:line, why it's wrong, and the input/state that triggers it. N/A if none. -->

### F1 — `<file:line>` — <what is wrong>

- Code: `<the exact line or expression at fault>`
- Triggered by: <concrete input, state, or timing>
- Impact: <what happens instead of the right outcome, and for whom — the reason for this severity>
- Evidence: <reproduced — command and observed result | by reading — what is still assumed>

| Option | Pros | Cons |
|---|---|---|
| **A — <approach>** | <specific gain> | <specific cost or risk> |
| **B — <approach>** | <specific gain> | <specific cost or risk> |

Recommended: <A | B> — <deciding reason>

## P1 — fix now or track
<!-- Safe to merge, but leaving it has a real cost: simplification, reuse, clarity, missing tests, defects with an unlikely trigger. Impact includes the trigger when there is one. N/A if none. -->

### F2 — `<file:line>` — <issue>

- Impact: <what triggers it, and what it costs if left alone>
- Evidence: <reproduced — command and observed result | by reading — what is still assumed>
- **A — <approach>** — pro: <gain>; con: <cost>
- **B — <approach>** — pro: <gain>; con: <cost>
- Recommended: <A | B> — <deciding reason>

## P2 — optional
<!-- Polish the author can decline. Same shape as P1; drop the Evidence line when there is nothing to run. N/A if none. -->

### F3 — `<file:line>` — <issue>

- **A — <approach>** — pro: <gain>; con: <cost>
- No real alternative: <why>

## Pre-existing
<!-- Defects already on the base branch that the change neither causes nor worsens. One line each; they don't affect the verdict. Delete this section if there are none. -->
- `<file:line>` — <defect and its impact>

## Refuted
<!-- Claims disproved during verification or reproduction, one line each; keep the ID if the finding had one. Delete this section if there are none. -->
- `<file:line>` — <claim> — <the quoted guard, or what was observed when it was run>

## Coverage
<!-- Deep pass only: one row per angle, plus the sweep. Count per angle before merging duplicates; "Findings" counts candidates that survived verification. Delete this section for a standard pass. -->

| Angle | Read | Not covered | Candidates | Findings |
|---|---|---|---|---|
| <angle> | <files and functions> | <gap and why, or "none"> | <n> | <n> |

## Verified but dropped
<!-- Only if the list was trimmed for length. One line each. Delete this section otherwise. -->

VERDICT: <PASS | FAIL — n P0>
