---
name: deep-review
description: Use for a deep, multi-angle code review — when the change touches security-sensitive surface, before a risky merge, or when the user asks for a thorough/deep review (e.g. /review-mr --deep). Structures the review as independent finder angles → adversarial verification → gap sweep, on any platform.
version: 0.1.0
# Model-facing; invoked via /review-mr --deep or by the delivery lead. Hidden from the / menu.
user-invocable: false
---

# Deep review harness

A single reviewer reads a diff once and finds what one pass finds. This harness
trades tokens for recall by running **many narrow passes** whose findings are
then **adversarially verified** and **swept for gaps**. Use it when a miss is
expensive; use the plain review-checklist when it isn't.

## Execution modes

- **Parallel subagents available** (Claude Code): run each finder angle as an
  independent subagent, concurrently. Angles must not see each other's output —
  independence is the point. Then verify, then sweep.
- **No subagents**: run the same angles as *sequential passes yourself*, one at
  a time. After each angle, append its candidates to a list and deliberately
  reset your framing before the next angle (re-read the angle's charter, work
  the diff fresh). Verification is a second, skeptic-stance pass over the list;
  the sweep is a final fresh read. Independence is weaker in one context —
  compensate by never pruning a candidate during finding, only during
  verification.

## Phase 1 — Finder angles

Give every angle the diff, the enclosing code, and the MR's stated intent.
Each returns candidates: `file:line`, one-line claim, and the concrete
input/state that triggers it. Angles never self-censor overlap — duplicates are
resolved later.

1. **Line-by-line** — read every hunk plus its enclosing function; for each
   line ask what input, state, or timing makes it wrong (inverted conditions,
   off-by-one, None/null deref, swallowed errors, wrong-variable copy-paste).
2. **Removed behavior** — for every deleted/replaced line, name the invariant
   it enforced and find where the new code re-establishes it. For additive
   diffs: find new paths that bypass guards the old paths enforced.
3. **Contract trace** — for each changed function, check every caller and
   callee for broken contracts: new preconditions, changed return shapes, new
   exceptions, shared-state assumptions across modules.
4. **Language pitfalls** — the classic footguns of the diff's language and
   frameworks (mutable defaults, late-binding closures, `==` coercion,
   encoding/locale assumptions, float equality, timezone naivety…).
5. **Security** — apply the **threat-model** skill to the diff: trace untrusted
   input to sinks, run its checklist (injection, secrets, crypto misuse,
   SSRF/deserialization, output-context injection such as CSV/HTML formulas,
   weak signing/MAC constructions, dependency risk).
6. **Cleanup** — three lenses in one pass: *reuse* (re-implements an existing
   helper — name it), *simplification* (derivable state, copy-paste variants,
   dead code — name the simpler form), *efficiency* (repeated I/O, full scans
   with no early exit, whole-file reads — name the cheaper form).
7. **Conventions** — read the project's agent/contributor rules files
   (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` at repo root and ancestor dirs
   of changed files). Flag only violations where you can quote the rule and the
   violating line.

## Phase 2 — Verify

Dedup candidates pointing at the same line/mechanism (keep the most concrete).
Then verify each candidate — by **executing the code when feasible**, else by
reading the proof into the claim:

- **CONFIRMED** — named trigger, observed/derived wrong outcome; quote the line.
- **PLAUSIBLE** — real mechanism, uncertain trigger; say what would confirm it.
- **REFUTED** — the code doesn't say that, or a guard exists; quote it.

Keep CONFIRMED and PLAUSIBLE. An executed reproduction beats any vote.

## Phase 3 — Sweep

One final fresh pass holding the verified list, hunting **only what isn't on
it** — the second-tier misses: extracted code that dropped a guard, test
setup/teardown asymmetry, defaults evaluated once, ordering/hash
non-determinism, semantics nobody specified (OR vs AND filters). Add anything
new to the verified list (via Phase 2).

## Output

Report in the team-artifacts `templates/review.md` shape — must-fix /
should-fix / nice-to-have, each finding `file:line` + why + trigger — ending
with the exact `VERDICT:` line. Severity per the **review-checklist** rubric
(resource/connection leaks and data-integrity risks are must-fix, not polish).

**No silent caps:** if you trim the list for length, keep all must-fix, and end
the report with `Dropped: <n> verified lower-severity findings — <one line each>`.
Silent truncation reads as "nothing else found", which is false.
