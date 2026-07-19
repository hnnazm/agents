---
description: Standalone senior code review of an MR/PR/branch/diff — findings + verdict inline, no pipeline, no .team/ artifacts. Pass --deep for the multi-angle harness (finder angles → verify → sweep). Can fix must-fix findings on request.
# User-only entry point: you invoke it explicitly.
user-invocable: true
disable-model-invocation: true
---

You are running a **standalone code review** — no pipeline, no `.team/` setup.

Target: $ARGUMENTS

## 1. Resolve the diff
- An MR/PR number or URL → fetch it (`glab mr diff <n>` / `gh pr diff <n>`).
- A branch/ref/range → `git diff <default-branch>...<ref>`.
- Empty → review the working tree + current branch against the default branch.
- State clearly what diff you resolved before reviewing.

## 2. Review — pick the depth
**Default (fast):** spawn **code-reviewer** in standalone mode (no subagents on
this platform → adopt the role yourself from the installed
`agents/code-reviewer.md`):
- Method: the **review-checklist** skill. Shape: the team-artifacts
  `templates/review.md` sections (must-fix / should-fix / nice-to-have, each
  finding with `file:line` and why), ending with the `VERDICT:` line.
- Standalone means: report inline; write no files. Judge against the MR's stated
  intent (description/linked issue) and the surrounding codebase's conventions.
- If the diff touches auth, data handling, or untrusted input, also run
  **security-reviewer** standalone and merge its findings (severity-tagged).

**`--deep` (thorough, ~10× cost):** run the **deep-review** skill instead —
independent finder angles → verification → gap sweep. On platforms with
subagents, angles run as parallel agents; without, run them as sequential
passes exactly as the skill describes. Use it for security-sensitive surface
or risky merges; also auto-suggest it (don't auto-run it) when the default
review's diff turns out to touch crypto, payments, or auth.

## 3. Report & offer next steps
Relay the findings and verdict. Do **not** fix anything unprompted. Then offer:
post the review as MR/PR comments, fix the must-fix items (spawn developer with
the findings), or stop.
