---
name: review
description: Use when reviewing a code diff — "review this code", "review the diff/PR/MR", "check my changes", "look over this branch" — and for a deliberately thorough pass ("deep review", "review this carefully", anything security-sensitive or risky to merge). Runs a systematic correctness → contract → simplicity pass by default, or independent finder angles → adversarial verification → gap sweep on request. Reports findings with a verdict and fix options to choose from; never edits unless asked. Not for finding the cause of a known defect, and not for designing a test suite.
metadata:
  version: "0.1.0"
---

# Code review

Review the diff against its stated intent — the design, the acceptance criteria, the MR description, the linked issue. You can't judge correctness without knowing what the change was *for*. Report; don't edit unless the user asks you to fix what you found.

## Pick the depth

- **Standard** (default) — one systematic pass. Right for most diffs.
- **Deep** — run it when the user asks for a thorough or deep review, passes `--deep`, or when the diff touches auth, crypto, payments, migrations, or anything where a miss is expensive. Costs roughly 10× the standard pass and finds a wider tail. If a standard pass turns out to touch that surface, say so and offer the deep pass — don't silently upgrade.

## Standard pass

1. **Read the contract first** — design, acceptance criteria, stated intent — then the diff.
2. **Correctness** (P0 territory):
   - Does the code do what the criteria say? Check each criterion against the diff.
   - Edge cases: null/empty, boundaries, error paths, concurrent access.
   - Resource handling: leaks, unclosed handles, missing cleanup on error paths.
   - State & invariants: can any path leave data inconsistent or lose it?
   - Breaking changes: are all callers of changed signatures/behavior updated?
3. **Contract:**
   - Matches the stated design? Deviations are findings unless justified.
   - Do tests exist, and do they assert the behavior (not just "runs without error")?
4. **Simplicity** (P1 or P2 territory):
   - Could this be less code? Does it duplicate something that already exists?
   - Names say what things are; comments say why, not what.
   - Matches surrounding conventions — style, structure, idiom.
   - No speculative generality, dead code, or unrelated drive-by changes.
5. **Classify** — see the rubric below.

## Deep pass

A single reviewer reads a diff once and finds what one pass finds. This harness trades tokens for recall by running **many narrow passes** whose findings are then **adversarially verified** and **swept for gaps**.

**Execution modes.** Run each finder angle as an independent subagent, concurrently, whenever you can start subagents. If you have a tool named `subagent`, call it once per angle in a single turn and load nothing else for it. Otherwise use a `tmux-subagents` skill if one is available, or the platform's own agent tool. Angles must not see each other's output, because independence is the point. Do this without asking first; choosing the deep pass already accepted the cost.

- **Save the diff to a file outside the tracked tree and name it in every brief**, along with the repo path and the change's stated intent. A read-only subagent can't run `git`.
- **When the platform limits how many run at once, start the remaining angles as slots free up.** Don't drop or merge angles to fit.

Only when no subagent can be started, run the same angles as *sequential passes yourself*, one at a time: after each angle, append its candidates to a list and deliberately reset your framing before the next (re-read the angle's charter, work the diff fresh). Independence is weaker in one context — compensate by never pruning a candidate during finding, only during verification. State in the report's coverage which mode ran.

**One report, filled in stages.** Every agent works on the same finding block from `templates/review.md` (relative to this skill), and only the lead reviewer writes `REVIEW.md`:

- **Finder angles and the sweep** fill the location, claim, `Code`, `Triggered by`, `Impact`, and `Evidence` (including any doubt about the claim), and report what they covered and couldn't cover. They don't assign an ID, severity, or fix options.
- **Verifiers** correct those fields, replace `Evidence` with what they ran or read, and add a verdict with the line that proves it. Every candidate gets a verdict.
- **The lead reviewer** merges the results: severity, ID, fix options, coverage, refuted candidates, and the overall verdict.

Paste the finding block and the agent's part of these instructions into each subagent's prompt, because a subagent may not have this skill loaded. Subagents return their blocks as the reply and write no files, so parallel agents never overwrite each other. In sequential passes, fill the same block stage by stage.

**Phase 1 — finder angles.** Give every angle the diff, the enclosing code, and the change's stated intent. Each returns candidates: `file:line`, a one-line claim, and the concrete input or state that triggers it. Angles never self-censor overlap; duplicates are resolved later.

1. **Line-by-line** — read every hunk plus its enclosing function; for each line ask what input, state, or timing makes it wrong (inverted conditions, off-by-one, null deref, swallowed errors, wrong-variable copy-paste).
2. **Removed behavior** — for every deleted or replaced line, name the invariant it enforced and find where the new code re-establishes it. For additive diffs: find new paths that bypass guards the old paths enforced.
3. **Contract trace** — for each changed function, check every caller and callee for broken contracts: new preconditions, changed return shapes, new exceptions, shared-state assumptions across modules.
4. **Language pitfalls** — the classic footguns of the diff's language and frameworks (mutable defaults, late-binding closures, `==` coercion, encoding/locale assumptions, float equality, timezone naivety…).
5. **Security** — trace untrusted input to its sinks, then work this checklist: injection (SQL, command, path traversal, template); secrets in code, config, or logs; crypto and randomness misuse; SSRF, deserialization, XXE; output-context injection (CSV/HTML formula injection, unescaped interpolation); weak signing or MAC construction; authz gaps and IDOR/BOLA on every changed endpoint; dependency and lockfile risk. This checklist is the floor, not the ceiling — if a `threat-model` skill is available, run it here for the full model.
6. **Cleanup** — three lenses in one pass: *reuse* (re-implements an existing helper — name it), *simplification* (derivable state, copy-paste variants, dead code — name the simpler form), *efficiency* (repeated I/O, full scans with no early exit, whole-file reads — name the cheaper form).
7. **Conventions** — read the project's agent and contributor rules (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` at the repo root and in ancestor dirs of changed files). Flag only violations where you can quote both the rule and the violating line.

**Phase 2 — verify.** Dedup candidates pointing at the same line or mechanism (keep the most concrete). Then verify each — one verifier may take the whole batch, as long as every candidate gets its own verdict — by **executing the code when feasible**, else by reading the proof into the claim:

- **CONFIRMED** — named trigger, observed or derived wrong outcome; quote the line.
- **PLAUSIBLE** — real mechanism, uncertain trigger; say what would confirm it.
- **REFUTED** — the code doesn't say that, or a guard exists; quote it.

Keep CONFIRMED and PLAUSIBLE. List REFUTED candidates in the report's `Refuted` section, one line each, with the quoted guard. An executed reproduction beats any vote.

**Phase 3 — sweep.** One final fresh pass holding the verified list, hunting **only what isn't on it** — the second-tier misses: extracted code that dropped a guard, test setup/teardown asymmetry, defaults evaluated once, ordering or hash non-determinism, semantics nobody specified (OR vs AND filters). Anything new goes back through Phase 2, by a verifier or by the lead reviewer when no further subagent is available.

## Classification

- **P0 — blocks the merge.** Incorrect, insecure, loses data, leaks a resource (connections, handles, memory — leaks are correctness, not polish), or misses an acceptance criterion. Each needs `file:line` and *why*.
- **P1 — fix now or track it.** Safe to merge, but leaving it has a real cost: missing tests, duplication, unclear code, or a defect that is unlikely in practice.
- **P2 — optional.** Polish the author can decline without explaining.

Likelihood counts: a defect whose trigger is unlikely in practice is P1 even when it breaks a stated criterion; name the trigger and why it is unlikely. Security and data-loss defects are the exception and stay P0, because an attacker seeks out the unlikely input and lost data can't be recovered.

A defect that already exists on the base branch and that the change neither causes nor worsens goes under `Pre-existing`, one line each. It doesn't affect the verdict, but never bury it among dropped findings.

Zero P0 = `PASS` (approve). Any P0 = `FAIL` (request changes).

## Fix options

Every finding ends in a decision that belongs to the user, so give them what they need to make it: the realistic ways to resolve it, each with its pros and cons.

- **Offer two or three options when they exist.** They must differ in approach, scope, or risk — a local guard versus fixing the shared helper, a fix now versus a follow-up issue — not in wording. "Leave it as is" is an option when the cost of the defect is genuinely acceptable; say what is being accepted.
- **Don't pad.** When only one fix is sensible, give that one and say why there is no real alternative. An invented option wastes the decision.
- **Make pros and cons specific to this code** — callers affected, behavior changed, migration needed, test cost. "Simpler" or "more work" alone doesn't help anyone choose.
- **Recommend one** and give the deciding reason.
- **Scale to severity.** A P0 gets the full comparison; a P2 usually needs one line per option.

## Reproduction

Each finding states its evidence: **reproduced** (the code was run and the wrong outcome observed — give the command and result) or **by reading** (derived from the code — name what is still assumed). A PLAUSIBLE finding is **by reading, unconfirmed**: say what would confirm it. Severity that rests on an unproven assumption is a guess, so let the user decide whether to back it up.

After writing the report, ask which of the findings not yet reproduced should be. Make the question answerable without opening the file: for each one worth considering, give its ID, what the reproduction would settle (that the defect is real, its severity, or both), and its rough cost or side effects. Recommend reproducing where the result could change the verdict or the choice of fix; recommend against it where reading is already conclusive, and for style, naming, and simplification findings, where there is nothing to run. If every finding is already settled, say so instead of asking.

For the findings the user picks:

1. Reproduce with the smallest failing test or script, kept outside the tracked tree. Never run it against production or shared data.
2. Update the finding in `REVIEW.md`: its evidence, its severity if the result changes it, and its options if the result rules one out or reveals another.
3. If the defect doesn't occur, move the finding to `Refuted` with what was observed. If the attempt was inconclusive, leave the evidence as **by reading** and say what blocked it.
4. Recompute the verdict and report what changed.

When nobody is available to answer, don't wait: leave the evidence as it stands and list the recommended reproductions in the reply.

## Rules of thumb

- Every P0 needs a line reference and a reason; "I don't like it" is not a category.
- Review what the code does, not what the description claims it does.
- Prefer removing complexity over adding it — flag additions that buy nothing.
- Don't block on style the codebase itself is inconsistent about.

## Output

Write `.workspaces/<slug>/REVIEW.md` in the repo under review, where `<slug>` names the change in kebab-case (the branch, the MR number, or the feature). Create the directory if it doesn't exist. Use `templates/review.md` (relative to this skill) as the skeleton, and strip its instruction comments from what you write.

Number findings `F1`, `F2`, … in one sequence across all severities, P0 first, so the user can answer by ID ("F1 option B, reproduce F3"). The ID leaves severity out because reproduction can change a finding's severity: move the finding to its new section and keep its ID.

Then, in the reply:

1. The verdict line, the P0 count, and the path to the file.
2. For each P0, one line: ID, the defect, the option names, and the recommended one. The full comparison and the remaining findings live in the file — don't restate them all in chat.
3. The two questions: which option to take for each finding, and which findings to reproduce first (see **Reproduction**). Choosing an option is not a request to edit; apply fixes only when the user asks for them.

**No silent caps:** trim only when the list passes about 20 findings, lowest severity first, and never a P0. List each trimmed finding in one line under `Verified but dropped`, and give the count in the reply. Silent truncation reads as "nothing else found", which is false.
