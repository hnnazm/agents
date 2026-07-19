---
name: work-item
description: Use when turning a rough request into a ready-to-paste tracker issue — "write a ticket", "create a Jira/GitLab/YouTrack issue", "draft a user story", "write a bug report", "spec out a task/spike/epic". Produces platform-agnostic markdown (INVEST, testable acceptance criteria) for any tracker. Not for code, PR descriptions, commit messages, or .team/ artifacts (those use team-artifacts).
version: 0.1.0
---

# Work item

Turn a rough request into a work item any teammate can pick up without
follow-up questions. A good item answers three things unambiguously: **why** it
matters, **what** must change, and **how anyone will know it is done**. Output
is clean, generic markdown that pastes into Jira, GitLab, GitHub, YouTrack,
Linear, Azure DevOps, or any other tracker — author the description only; never
file it through an API.

This skill writes *external tracker* issues. Internal `.team/<initiative>/`
artifacts (including its `ticket.md`) use the team-artifacts skill instead.

## Pick the type

| Type | Use when | Template |
|---|---|---|
| Story | A user-facing capability or behavior change | `templates/story.md` |
| Bug | Something is broken and must be fixed | `templates/bug.md` |
| Task | Technical work with no user-facing behavior (chore, refactor, infra) | `templates/task.md` |
| Spike | Time-boxed research to answer a question | `templates/spike.md` |
| Epic | A large effort spanning multiple stories | `templates/epic.md` |

## Workflow

1. **Classify.** Infer the type from the table above. Ask a single clarifying
   question only when the type is genuinely ambiguous ("fix the slow dashboard"
   — Bug, or performance Task?). Invoked with no detail, ask what to capture.
2. **Interview for the essentials.** Each type has fields that cannot be
   invented. If the request is missing them, ask — **batched into one short
   round**, not drip-fed — and don't draft until they're known:
   - *Story* — persona, capability wanted, benefit (why), ≥ 1 acceptance criterion.
   - *Bug* — steps to reproduce, expected vs actual result, environment.
   - *Task* — the objective and how "done" is judged.
   - *Spike* — the question(s) to answer and the timebox.
   - *Epic* — the outcome and how success is measured.

   Handle every remaining unknown, vague phrase, or open question explicitly —
   see **Handling unknowns** below. Never let one pass silently into the draft.
3. **Draft from the template.** Read `templates/<type>.md` and fill every
   section: replace every `<placeholder>` and `> TODO:`, delete the instruction
   comments, drop optional sections that don't apply, keep required ones. Apply
   `references/best-practices.md` while writing.
4. **Self-check** against the quality checklist in the reference. In
   particular: title is a plain imperative summary (no bracket prefix);
   criteria are testable and cover the happy path plus key edge/error cases;
   scope and out-of-scope are stated; no vague words ("fast", "user-friendly",
   "handle correctly") survive without a measurable definition; every unknown
   is either answered, an accepted assumption, or an explicit `> TODO:` — none
   silently guessed.
5. **Deliver** the finished item inside a fenced `markdown` code block so it
   copies in one action. Below the block, list any assumptions made and any
   `> TODO:` left in the item, then offer in one line to adjust granularity,
   split a large item, or reformat for a specific tracker.

## Handling unknowns

Anything the request leaves unknown, vague, or open — a missing threshold, an
undefined persona, "fast"/"secure"/"handle gracefully", an unstated error
behavior, an ambiguous scope boundary — must be surfaced, never quietly
invented. Silent guesses are the top cause of wrong tickets: they read as
decided fact, so nobody questions them.

For each one, do all three in order:

1. **Say what is unknown**, in one line, naming the field it affects.
2. **Give your best suggestion** — a concrete, specific proposal (a number, a
   behavior, a phrasing), plus the one-line reasoning behind it. Never present
   the gap without a proposal; the user should be able to answer "yes" and move
   on.
3. **Ask the user to choose** how it lands:
   - *Accept the suggestion* — it goes into the item as normal content, and is
     listed as an assumption when you deliver.
   - *Capture it in the item as an open question* — it goes in as an explicit
     `> TODO: <question>` (or in the "Open questions" section) so the assignee
     resolves it, and does not block drafting.
   - *Answer it now* — the user supplies the real value and you use that.

Rules for doing this well:

- **Batch, don't drip.** Collect every unknown and ask in one round, each with
  its own suggestion. Use the platform's structured question mechanism if one
  exists; otherwise a short numbered list.
- **Blocking vs non-blocking.** Only the type's essentials (workflow step 2)
  block drafting. Everything else should default to your suggestion or a
  `> TODO:` so the user always gets a usable draft.
- **A vague word is an unknown.** "Fast", "large", "intuitive", "handle
  errors" each trigger the three steps above — propose the measurable version
  ("p95 < 300 ms") rather than copying the adjective through.
- **Mark assumptions in the item** where they change behavior — a short
  *Assumptions* note under Context beats an invisible decision.
- **Don't manufacture uncertainty.** Anything the request states, the codebase
  answers, or convention settles is not an unknown — decide it and move on.

## Writing rules

Highest-value rules; full rationale and examples live in the reference file.

- **Title** — a plain, concise imperative summary of the *outcome*, under ~80
  characters. No bracket prefix (no `[BE]`/`[FE]`/`[Bug]` — the tracker's
  component/label/type fields carry that). Good: `Validate uploaded image file
  ID on MTID creation`. Weak: `Add if-check in MtidService.create()`.
- **Story voice** — `As a <persona>, I want <capability>, so that <benefit>.`
  The benefit is mandatory and must lie outside the capability itself; a story
  without a real "so that" is a task. Use a specific persona, never "as a user".
  When the persona is meaningless or the situation is the point, use a job
  story: `When <situation>, I want <motivation>, so I can <outcome>.` The
  one-liner is a summary, not the spec — context lives in *Context / Why*,
  behavior in *Acceptance Criteria*, and neither restates the other.
- **Acceptance criteria are the contract** — one behavior per criterion, each
  independently verifiable. Pick the format per criterion, not per ticket: a
  flow with a trigger → Given/When/Then; a set of rules over the same operation
  → a rule list with modal verbs ("must", "should not"); the same rule across
  many inputs → an examples table (rule stated once, one row per case). Don't
  force Gherkin — filler Givens or a scenario per field mean the wrong format.
- **Bound the work** — state in-scope and, explicitly, out-of-scope. Ambiguous
  scope is the top cause of rework.
- **No unquantified adjectives** — replace "fast", "large", "secure", "handle
  gracefully" with a measurable target or a concrete expected behavior.
- **Tables for structured detail** — config, data-model, validation, and
  endpoint detail go in markdown tables, not prose.

## Files

- `templates/<type>.md` — the five skeletons (story, bug, task, spike, epic);
  read the matching one at drafting time.
- `references/best-practices.md` — title conventions, INVEST, testable-AC
  patterns, bug-report standards, DoR/DoD, the anti-ambiguity table, SPIDR
  splitting, and the quality checklist. Read while drafting and self-checking.

## Smell test

A good work item lets a teammate who wasn't in the conversation start the work
— and lets a reviewer judge "done" — without asking the author anything.
