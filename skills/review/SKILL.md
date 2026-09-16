---
name: review
description: Use when reviewing a code diff — "review this code", "review the diff/PR/MR", "check my changes", "look over this branch" — and for a deliberately thorough pass ("deep review", "review this carefully", anything security-sensitive or risky to merge). Runs a systematic correctness → contract → simplicity pass by default, or independent finder angles → adversarial verification → gap sweep on request. Reports findings with a verdict; never edits unless asked. Not for finding the cause of a known defect, and not for designing a test suite.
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
2. **Correctness** (must-fix territory):
   - Does the code do what the criteria say? Check each criterion against the diff.
   - Edge cases: null/empty, boundaries, error paths, concurrent access.
   - Resource handling: leaks, unclosed handles, missing cleanup on error paths.
   - State & invariants: can any path leave data inconsistent or lose it?
   - Breaking changes: are all callers of changed signatures/behavior updated?
3. **Contract:**
   - Matches the stated design? Deviations are findings unless justified.
   - Do tests exist, and do they assert the behavior (not just "runs without error")?
4. **Simplicity** (should-fix territory):
   - Could this be less code? Does it duplicate something that already exists?
   - Names say what things are; comments say why, not what.
   - Matches surrounding conventions — style, structure, idiom.
   - No speculative generality, dead code, or unrelated drive-by changes.
5. **Classify** — see the rubric below.

## Deep pass

A single reviewer reads a diff once and finds what one pass finds. This harness trades tokens for recall by running **many narrow passes** whose findings are then **adversarially verified** and **swept for gaps**.

**Execution modes.** With parallel subagents (Claude Code), run each finder angle as an independent subagent, concurrently — angles must not see each other's output, because independence is the point. Without subagents, run the same angles as *sequential passes yourself*, one at a time: after each angle, append its candidates to a list and deliberately reset your framing before the next (re-read the angle's charter, work the diff fresh). Independence is weaker in one context — compensate by never pruning a candidate during finding, only during verification.

**Phase 1 — finder angles.** Give every angle the diff, the enclosing code, and the change's stated intent. Each returns candidates: `file:line`, a one-line claim, and the concrete input or state that triggers it. Angles never self-censor overlap; duplicates are resolved later.

1. **Line-by-line** — read every hunk plus its enclosing function; for each line ask what input, state, or timing makes it wrong (inverted conditions, off-by-one, null deref, swallowed errors, wrong-variable copy-paste).
2. **Removed behavior** — for every deleted or replaced line, name the invariant it enforced and find where the new code re-establishes it. For additive diffs: find new paths that bypass guards the old paths enforced.
3. **Contract trace** — for each changed function, check every caller and callee for broken contracts: new preconditions, changed return shapes, new exceptions, shared-state assumptions across modules.
4. **Language pitfalls** — the classic footguns of the diff's language and frameworks (mutable defaults, late-binding closures, `==` coercion, encoding/locale assumptions, float equality, timezone naivety…).
5. **Security** — trace untrusted input to its sinks, then work this checklist: injection (SQL, command, path traversal, template); secrets in code, config, or logs; crypto and randomness misuse; SSRF, deserialization, XXE; output-context injection (CSV/HTML formula injection, unescaped interpolation); weak signing or MAC construction; authz gaps and IDOR/BOLA on every changed endpoint; dependency and lockfile risk. This checklist is the floor, not the ceiling — if a `threat-model` skill is available, run it here for the full model.
6. **Cleanup** — three lenses in one pass: *reuse* (re-implements an existing helper — name it), *simplification* (derivable state, copy-paste variants, dead code — name the simpler form), *efficiency* (repeated I/O, full scans with no early exit, whole-file reads — name the cheaper form).
7. **Conventions** — read the project's agent and contributor rules (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` at the repo root and in ancestor dirs of changed files). Flag only violations where you can quote both the rule and the violating line.

**Phase 2 — verify.** Dedup candidates pointing at the same line or mechanism (keep the most concrete). Then verify each — by **executing the code when feasible**, else by reading the proof into the claim:

- **CONFIRMED** — named trigger, observed or derived wrong outcome; quote the line.
- **PLAUSIBLE** — real mechanism, uncertain trigger; say what would confirm it.
- **REFUTED** — the code doesn't say that, or a guard exists; quote it.

Keep CONFIRMED and PLAUSIBLE. An executed reproduction beats any vote.

**Phase 3 — sweep.** One final fresh pass holding the verified list, hunting **only what isn't on it** — the second-tier misses: extracted code that dropped a guard, test setup/teardown asymmetry, defaults evaluated once, ordering or hash non-determinism, semantics nobody specified (OR vs AND filters). Anything new goes back through Phase 2.

## Classification

**Must-fix** = incorrect, insecure, loses data, leaks a resource (connections, handles, memory — leaks are correctness, not polish), or misses an acceptance criterion. Each needs `file:line` and *why*. **Should-fix** = worth doing, not blocking. **Nice-to-have** = optional.

Zero must-fix = `PASS` (approve). Any must-fix = `FAIL` (request changes).

## Rules of thumb

- Every must-fix needs a line reference and a reason; "I don't like it" is not a category.
- Review what the code does, not what the description claims it does.
- Prefer removing complexity over adding it — flag additions that buy nothing.
- Don't block on style the codebase itself is inconsistent about.

## Output

Write `.workspaces/<slug>/REVIEW.md` in the repo under review, where `<slug>` names the change in kebab-case (the branch, the MR number, or the feature). Create the directory if it doesn't exist. Use `templates/review.md` (relative to this skill) as the skeleton, and strip its instruction comments from what you write.

Then, in the reply: the verdict line, the must-fix count, and the path to the file. Findings live in the file — don't restate them all in chat.

**No silent caps:** if you trim the list for length, keep every must-fix and end the report with `Dropped: <n> verified lower-severity findings — <one line each>`. Silent truncation reads as "nothing else found", which is false.
