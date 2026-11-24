---
name: write-issue
description: Use when turning a rough request into a ready-to-paste tracker issue — "write a ticket", "create a Jira/GitLab/YouTrack issue", "draft a user story", "write a bug report", "spec out a task/spike/epic". Produces platform-agnostic markdown (INVEST, testable acceptance criteria) for any tracker. Not for code, PR descriptions, or commit messages.
metadata:
  version: "0.3.0"
---

# Work item

Turn a rough request into a work item any teammate can pick up without follow-up questions. A good item answers three things unambiguously: **why** it matters, **what** must change, and **how anyone will know it is done**. Output is clean, generic markdown that pastes into Jira, GitLab, GitHub, YouTrack, Linear, Azure DevOps, or any other tracker — author the description only; never file it through an API.

## Pick the type

| Type | Use when | Template |
|---|---|---|
| Story | A user-facing capability or behavior change | `templates/story.md` |
| Bug | Something is broken and must be fixed | `templates/bug.md` |
| Task | Technical work with no user-facing behavior (chore, refactor, infra) | `templates/task.md` |
| Spike | Time-boxed research to answer a question | `templates/spike.md` |
| Epic | A large effort spanning multiple stories | `templates/epic.md` |

One request can need more than one item — see **Multiple items** below.

## Workflow

1. **Classify.** Infer the type from the table above. Invoked with no detail, ask what to capture.
2. **Ask once.** Everything needed from the user goes in a *single* round: an ambiguous type ("fix the slow dashboard" — Bug, or performance Task?), the type's essentials, and every unknown with its proposed answer (see **Handling unknowns**). Never drip-feed questions across turns. The essentials cannot be invented, and they alone block drafting:
   - *Story* — persona, capability wanted, benefit (why), ≥ 1 acceptance criterion.
   - *Bug* — steps to reproduce, expected vs actual result, and environment. Capture the actual result in *Summary* and express the expected result as the first, testable *Acceptance Criterion*.
   - *Task* — the objective and how "done" is judged.
   - *Spike* — the question(s) to answer and the timebox.
   - *Epic* — the outcome and how success is measured.
3. **Draft from the template.** Read `templates/<type>.md` and fill every section: replace every `<placeholder>` and `> TODO:`, delete the instruction comments, drop optional sections that don't apply, keep required ones. Apply `references/best-practices.md` while writing.
4. **Self-check** against the quality checklist in the reference. In particular: the title fits its type (imperative outcome for story and task, the symptom for a bug, the question for a spike, the capability for an epic), carries no bracket prefix, and names a state that *closes* rather than an area of ongoing work; the item is a vertical slice, not one technical layer of a bigger item; it says what and why without prescribing how; criteria are testable and cover the happy path plus key edge/error cases; scope and out-of-scope are stated; no vague words ("fast", "user-friendly", "handle correctly") survive without a measurable definition; every unknown is either answered, an accepted assumption, or an explicit `> TODO:` — none silently guessed.

   Then sweep the reference's **Anti-patterns** list — horizontal slices, an activity list standing in for scope, filler criteria, AC swollen into a specification, a package with nothing demonstrable for months. Those are the failures that survive a casual read, so they need a deliberate look rather than a general one.

   Then check **Definition of Ready** — value clear, acceptance criteria present and testable, dependencies known, scope bounded, estimable. Acceptance has to be testable *before* anyone starts, which is the whole point of writing it here rather than discovering it in review. Deliver the item either way, but if a condition fails, say which one and what would settle it (step 5) instead of letting the assignee find out.
5. **Deliver** the finished item inside a fenced code block so it copies in one action. Tag the fence `markdown` and open it with **four** backticks, not three: items routinely carry their own triple-backtick block (a log paste, a payload, a config snippet), and a three-backtick wrapper ends at the first of them. Below the block, list any assumptions made and any `> TODO:` left in the item, then offer in one line to adjust granularity, split a large item, or reformat for a specific tracker (Jira's editor, for one, renders `- [ ]` literally instead of as checkboxes).

## Multiple items

A request that needs more than one item gets more than one item — don't compress it into a single overloaded ticket.

- **Epic + stories.** When the ask spans several iterations, write the epic first, then its child stories as thin vertical slices (SPIDR, in the reference) and list them under *Child Stories*.
- **Story + spike.** When a story fails **E**stimable on an open unknown, carve the unknown out as a spike and record the dependency in both items.
- **Bug + task.** A defect that also needs cleanup is one bug (the fix) plus one task (the cleanup) — not a bug with a refactor smuggled into its scope.
- **Split until something is demonstrable soon.** If the first thing anyone could be shown is more than one or two sprints out (~a month), the package is too big however coherent it reads — split it and order the slices so the riskiest assumption is tested first.
- **Order them, and say why.** Each item goes in its own fenced block, in the order they would be picked up: an epic before its children, a blocking defect before the work it blocks, and otherwise whichever item the others depend on. State the ordering in one line so the reader can disagree with it — an unexplained order reads as arbitrary and gets ignored.
- **Don't fan out uninvited.** If the split isn't clearly implied by the request, deliver the single best item and offer the breakdown in one line.

## Handling unknowns

Anything the request leaves unknown, vague, or open — a missing threshold, an undefined persona, "fast"/"secure"/"handle gracefully", an unstated error behavior, an ambiguous scope boundary — must be surfaced, never quietly invented. Silent guesses are the top cause of wrong tickets: they read as decided fact, so nobody questions them.

For each one, do all three in order:

1. **Say what is unknown**, in one line, naming the field it affects.
2. **Give your best suggestion** — a concrete, specific proposal (a number, a behavior, a phrasing), plus the one-line reasoning behind it. Never present the gap without a proposal; the user should be able to answer "yes" and move on.
3. **Ask the user to choose** how it lands — answer it now, accept the suggestion (it becomes normal content, listed as an assumption), or defer it into the item as an explicit `> TODO:`. Those three landings, and what each looks like in the finished item, are tabulated in
   `references/best-practices.md` under *Avoiding ambiguity*. Every unknown must end in exactly one of them; a fourth landing — guessed and unmarked — is the failure this procedure exists to prevent.

Rules for doing this well:

- **Batch, don't drip.** Every unknown goes into the single question round of workflow step 2, each with its own suggestion. Use the platform's structured question mechanism if one exists; otherwise a short numbered list.
- **Blocking vs non-blocking.** Only the type's essentials block drafting. Everything else defaults to your suggestion or a `> TODO:`, so the user always gets a usable draft.
- **A vague word is an unknown.** "Fast", "large", "intuitive", "handle errors" each trigger the three steps above — propose the measurable version ("p95 < 300 ms") rather than copying the adjective through.
- **Mark assumptions in the item** where they change behavior — an entry under *Open Questions & Assumptions* beats an invisible decision.
- **Don't manufacture uncertainty.** Anything the request states, the codebase answers, or convention settles is not an unknown — decide it and move on.

## Writing rules

Highest-value rules; full rationale and examples live in the reference file.

- **Title** — a plain, concise summary of the *outcome*, under ~80 characters, phrased to suit the type (imperative for story/task, the symptom for a bug, the question for a spike, the capability for an epic). No bracket prefix (no `[BE]`/`[FE]`/`[Bug]` — the tracker's component/label/type fields carry that). Good: `Validate uploaded image file ID on MTID creation`. Weak: `Add if-check in MtidService.create()` (a mechanism) or `Search improvements` (a workstream). A title fails in both directions; the test against the second is closure — an outcome becomes true and the item closes, a workstream never does.
- **What and why, not how** — the item states the outcome and the reason for it; the team decides the implementation. Record constraints that genuinely bind (an existing contract, a regulatory limit, a schema already in production); leave open the decisions that are the team's to make — routes and verbs, storage and schema design, libraries, which files to touch. The line is ownership, not detail level: a constraint is something the team must honor, a design decision is something they get to choose. Detail on the wrong side of that line reads as a requirement and quietly removes the choice. When this rule collides with "no unquantified adjectives" — stating a rule precisely enough to test would name the technique ("differs by one character" implies edit distance) — resolve it with an examples table: enumerate the cases, let the rows be the definition, and keep the sentence technique-neutral.
- **The why is for the business, the approach is for the engineer** — every item has two audiences, and its *why* section (`Objective / Why`, `Context / Why`, `Goal / Outcome`, a bug's `Severity / Impact`) belongs to the non-technical one. A stakeholder or PM must be able to read it and understand what is at stake without knowing the codebase: plain language, no class, service, or library names, no unexplained jargon or acronyms. Where a technical term is unavoidable, state what it costs or enables in business terms — risk, cost, time, reliability, compliance, user impact. Good: `Records can currently be created pointing at files the requester's team does not own, so one customer's data can surface in another's export.` Weak: `MtidService.create() does not validate the fileId against the group ACL.` The technical shape of the change belongs in `Description / Approach` (or `Details`), not here.
- **One vertical slice per item** — each item delivers observable value or a usable increment on its own. Never split by technical layer ("the API layer", "the DB layer"), and don't launder such a layer into a Task to get around the value test; re-slice it instead (SPIDR, in the reference).
- **Story voice is for stories** — `As a <persona>, I want <capability>, so that <benefit>.` The benefit is mandatory and must lie outside the capability itself; a story without a real "so that" is a task. Use a specific persona, never "as a user". When the persona is meaningless or the situation is the point, use a job story: `When <situation>, I want <motivation>, so I can <outcome>.` The one-liner is a summary, not the spec — context lives in *Context / Why*, behavior in *Acceptance Criteria*, and neither restates the other. Never carry this form into a Task, Spike, or Epic: the "so that" is a value test, and a type that has no user-facing benefit to claim can only fill it falsely — a Task with a real "so that" is a Story. Where a task has one specific internal beneficiary, the job story is the honest form; where it has none, `Objective / Why` carries the reason.
- **Acceptance criteria are the contract** — one behavior per criterion, each independently verifiable, written as a **numbered** list so any criterion can be cited in review or QA ("AC 3 fails"). Numbers, not checkboxes: a criterion is verified against, not ticked off — checkboxes are for *Definition of Done*. Two formats, picked per criterion rather than per ticket: a flow with a trigger → Given/When/Then, written inside a fenced `` ```gherkin `` block that opens with a `Scenario:` line and indents its steps two spaces beneath it; a set of rules over the same operation → a modal-verb sentence ("must", "should not"). Don't force Gherkin — filler Givens or a scenario per field mean the wrong one.
- **Long criteria get a summary line, not a longer line** — keep each numbered criterion to ~30 words. A short one is a plain sentence; anything needing an elaboration, a table of cases, or a Gherkin scenario becomes a **bold one-line summary** with that detail indented beneath it, lined up with the criterion's own text. The list stays scannable at a glance, and each piece of detail stays attached to the criterion it belongs to instead of floating between them.
- **An examples table supplements a criterion; it is never a criterion** — when the same rule holds across many inputs, state the rule once (in either format) and enumerate the cases as rows beneath it, rather than writing a near-identical criterion per input. The sentence above the table is what is being agreed; the rows are instances of it. A table with no rule above it states cases without saying what they are cases of, and every row must exercise that same rule — a row needing a "because" clause to make sense is a second rule in disguise, and any normalization the rule depends on (parsing, casing, canonicalization) is its own criterion stated first. Keep the table *inside* its criterion — indented to line up with the criterion's text, under that criterion's bold summary line. Pulled out to the outer level it stops belonging to any criterion and reads as a free-floating grid. Watch the indent: detail sits at the criterion's own text column (three spaces after `1. `), and four or more spaces past that column is parsed as a code block instead.
- **Prevention items state what is prevented** — when the point of the item is to stop abuse, fraud, unauthorized access, or leakage, the criteria must name the attempt being blocked, the nearest legitimate case that must still succeed, and what happens when the control is unavailable or its data is stale. Without those, every criterion still passes on a build where the control does nothing. Anything touching auth, secrets, untrusted input, or the network deserves a real threat model feeding criteria back here — run a `threat-model` skill if one is available, otherwise work the attack cases by hand.
- **Bound the work** — state in-scope and, explicitly, out-of-scope. Ambiguous scope is the top cause of rework.
- **No unquantified adjectives** — replace "fast", "large", "secure", "handle gracefully" with a measurable target or a concrete expected behavior.
- **Tables for structured detail** — config, data-model, validation, and endpoint detail go in markdown tables, not prose.

## Output

Deliver the item in chat as described in step 5 — the fenced block is what gets pasted into the tracker — **and** write the same content to `.workspaces/<slug>/ISSUE.md` in the relevant repo, where `<slug>` names the item in kebab-case. Create the directory if it doesn't exist. Multiple items from one request go in one file, in the delivery order, separated by `---`. State the path below the block, with the assumptions and open `> TODO:`s.

## Files

- `templates/<type>.md` — the five skeletons (story, bug, task, spike, epic); read the matching one at drafting time.
- `references/best-practices.md` — title conventions per type, INVEST, testable-AC patterns, bug-report standards, DoR/DoD, the anti-ambiguity table, the three landings for an unknown, SPIDR splitting, the anti-pattern list, and the quality checklist. Read while drafting and self-checking.

## Smell test

A good work item lets a teammate who wasn't in the conversation start the work — and lets a reviewer judge "done" — without asking the author anything.
