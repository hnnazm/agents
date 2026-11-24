# Work-item best practices

Detailed standards behind the `write-issue` skill. Consult while drafting (workflow step 3) and self-checking (step 4).

## Title conventions

- Format: a plain, concise title with no bracket prefix. Do not tag the title with an area/scope (`[BE]`, `[FE]`, `[API]`, …) or type (`[Bug]`, `[Task]`, …); the tracker's own component/label/type fields carry that metadata.
- **The phrasing follows the type.** Imperative mood is the story/task rule, not a house style — a bug titled in the imperative describes the fix rather than the defect, which is what the reader is searching for.

  | Type | The title states | Example |
  |---|---|---|
  | Story / Task | The outcome, imperative mood | `Validate uploaded image file ID on MTID creation` |
  | Bug | The symptom, as observed | `MTID creation accepts a file ID owned by another group` |
  | Spike | The question to resolve | `Which object store fits MTID attachments at 50 req/s?` |
  | Epic | The capability or outcome, as a noun phrase | `Attachment support for MTID records` |

- Describe the *outcome*, not the mechanism.
  - Good: `Validate uploaded image file ID on MTID creation`
  - Weak: `Add if-check in MtidService.create()` (mechanism, not outcome)
- Describe an outcome, not a **workstream**. A title fails in two opposite directions: too low-level (a mechanism) or too open-ended (an area of ongoing activity). The test is closure — **an outcome becomes true and the item closes; a workstream never closes.** If you cannot say what would have to be true for this to be finished, it is a workstream, not an item.
  - Weak: `Search improvements`, `Payments work`, `Auth hardening — phase 1`
  - Good: `Return search results ranked by recency for saved queries`
  - A workstream that is genuinely large is an epic whose title still names a reached state (`Attachment support for MTID records` — done when records carry attachments), not a container for whatever gets done under it.
- Keep it under ~80 characters. If the title needs "and", it is probably two items.

## INVEST — the test for a good story

A well-formed story is:

- **I**ndependent — deliverable on its own, minimal ordering dependencies.
- **N**egotiable — states the intent, leaves room for implementation discussion.
- **V**aluable — delivers observable value to a user or the business (the "so that").
- **E**stimable — clear enough that the team can size it. If not, write a Spike first.
- **S**mall — fits comfortably in one iteration; split if it does not.
- **T**estable — has acceptance criteria that can be objectively verified.

Routing a failure:

- **Fails E** — precede it with a Spike.
- **Fails S** — split it, vertically (see Splitting below).
- **Fails V** — establish *why* before reclassifying it as a Task. Work can lack user-facing value for two very different reasons:
  - It is genuinely infrastructural — a dependency bump, a migration, a build or tooling change, cost or debt work. That is a **Task**.
  - It is one layer of a larger story — the API half, the DB half, the UI half. That is a **horizontal slice**, and calling it a Task launders a bad split into a well-formed item: Tasks carry no **V** requirement, so no later check catches it. **Re-slice vertically instead.**

## Story format, and what it does not cover

The `As a … I want … so that …` form (Connextra) is the default, but it is only the *card* in Ron Jeffries' three Cs — Card, Conversation, Confirmation. It was designed as a placeholder for a conversation, not as the whole specification. A written ticket has no conversation attached, so the card alone is never enough: the ticket must carry what that conversation would have supplied. That is the job of *Context / Why* (situation, trigger, constraints, prior decisions) and *Acceptance Criteria* (the confirmation).

- **Connextra** — `As a <persona>, I want <capability>, so that <benefit>.` Default. Requires a *specific* persona; "as a user" carries no information.
- **Job story** — `When <situation>, I want <motivation>, so I can <outcome>.` Use when the persona is meaningless (backend, platform, internal tooling) or when the triggering situation, not the role, is what matters.
- **Feature-injection order** — `In order to <value>, as a <role>, I want <capability>.` Value-first phrasing; useful when the "why" is suspected to be weak, because it fails loudly.

All three forms are **story forms**, and none of them belongs on a Task, Spike, or Epic. The "so that" is the value test: a type defined by having no user-facing benefit can only fill it falsely (`As a developer, I want the dependency bumped, so that the build is secure` — the persona is the person doing the work, and the benefit restates the capability), or fill it truthfully, in which case the item was a Story all along. Putting the form on a Task also blunts the horizontal-slice check: a laundered layer gains a value-looking sentence and passes a casual read. A task's reason belongs in *Objective / Why*, written as below; where the task has one specific internal beneficiary (on-call engineer, release manager, data analyst), the job story is the honest form, because it names a situation rather than inventing a role.

Two failure modes to check for:

- **Tautological "so that"** — `I want to log in, so that I can log in.` The benefit must exist outside the capability: a job completed, time saved, risk or error avoided, a decision enabled.
- **Requirements restated in prose.** Behavioral requirements belong in Acceptance Criteria, once. A parallel `The system shall…` list (IEEE-830 style) beside a set of AC duplicates the contract in two formats — they drift, and no reader can tell which one is authoritative. Narrative sections carry background and constraints; AC carry behavior.

## The why is for the business, the approach is for the engineer

Every item has two audiences. The *why* section — `Objective / Why` (task), `Context / Why` (story), `Goal / Outcome` (epic), `Background / Motivation` (spike), `Severity / Impact` (bug) — belongs to the non-technical one: a stakeholder, PM, or product owner who decides whether this is worth doing but does not know the codebase.

- **Plain language.** No class, service, or library names; no unexplained jargon or acronyms the business does not use.
- **Translate, don't drop.** Where a technical term is unavoidable, say what it costs or enables — risk, cost, time, reliability, compliance, user impact.
- **The technical shape goes elsewhere.** `Description / Approach` and `Details` are the engineer's sections. A why that reads like a diff summary leaves the decision-maker unable to judge the item.

| | |
|---|---|
| Good | `Records can currently be created pointing at files the requester's team does not own, so one customer's data can surface in another's export.` |
| Weak | `MtidService.create() does not validate the fileId against the group ACL.` |

Both sentences describe the same defect. Only the first lets someone outside the team say whether it matters.

## Writing testable acceptance criteria

Acceptance criteria (AC) are the contract for "done". They must be verifiable by someone other than the author.

- **Number them.** Acceptance criteria are a numbered list, never checkboxes. A number is an address — QA, review, and the assignee can all say "AC 3 fails" and mean the same line. Checkboxes say "tick me when done", which is *Definition of Done*'s job; a criterion is something a build is verified against.
- **One behavior per criterion.** Compound criteria hide untested cases.
- **~30 words per criterion, then a summary line.** A short criterion is a plain sentence. Anything longer — an elaboration, a table of cases, a Gherkin scenario — becomes a **bold one-line summary** with its detail indented beneath, lined up with the criterion's own text:

  ````
  4. **Uploads are rejected once the per-account daily quota is reached.**

     ```gherkin
     Scenario: Upload attempted after the daily quota is spent
       Given an account that has uploaded 50 files today
       When it uploads another
       Then the request is rejected with 429 and QUOTA_EXCEEDED
     ```
  ````

  The list stays scannable — a reader gets the whole contract from the bold lines alone — and each block of detail stays attached to the criterion it belongs to. Indentation is load-bearing: detail sits at the criterion's text column (three spaces after `1. `); four or more spaces past that column is parsed as an indented code block.
- **Gherkin goes in a fenced `` ```gherkin `` block, opening with `Scenario:`.** One step per line, steps indented two spaces under the `Scenario:` line, not a run-on sentence with bolded keywords. The `Scenario:` line names the case being exercised; the bold summary above states the criterion. Keep them distinct — a Scenario name that repeats the summary verbatim is a wasted line. Use `Scenario Outline:` with an `Examples:` table when the same flow runs over several inputs. The fence gives syntax highlighting in most trackers, survives copy-paste into a feature file, and makes a multi-step scenario readable — which is the point of choosing Gherkin over a rule. Because items now routinely carry a fenced block, always wrap the delivered item in a **four**-backtick fence.
- **Cover more than the happy path.** Include invalid input, permission/authz failures, empty/boundary values, and error responses.
- **When the value is prevention, name what is prevented.** For an item whose point is to stop something — abuse, spam, fraud, unauthorized access, data leakage — "the control is in place" is not a contract; "this specific attempt fails" is. Three criteria are the minimum, and none of them is the happy path:
  - **The attempt being blocked**, with its observable rejection — the thing the item exists to stop, written as a case someone can run.
  - **The nearest legitimate case, which must still succeed.** Prevention buys its value at the cost of false positives, so the expensive false positive is part of the contract, not a regression discovered later.
  - **Behavior when the control is unavailable or its data is stale** — fail open or fail closed. Deciding this in the item is the difference between a chosen tradeoff and whichever one the implementation happened to produce.

  A prevention item without an adversarial criterion has recorded an intention, not an acceptance: every criterion passes on a build where the control does nothing at all. This bullet is a floor, not a substitute — a change touching auth, secrets, untrusted input, or the network gets a real threat model (the `threat-model` skill), and its findings come back as criteria here.
- **Two formats — every criterion is one or the other:**
  - *Given/When/Then (Gherkin)* — best for behavioral flows; one step per line, in a fence:

    ```gherkin
    Scenario: MTID created with a file the requester's group owns
      Given a valid file ID owned by the user's group
      When the MTID is created
      Then the stored record references the resolved SeaweedFS path and checksum
    ```

  - *Modal-verb rule* — best for validation/config sets; phrase each rule with a modal verb ("should" / "should not" / "must" / "must not") so the expected behavior is explicit:
    - `The request should be rejected with 422 when the file's module does not match the field (primaryImageFilepath should be an MTID-module file).`
    - `A file owned by a different user group should not be linked to the record.`
- **Choosing between them** — pick per criterion, not per ticket; one item routinely uses both:
  - a flow with a trigger and an observable outcome → *Given/When/Then*
  - a set of independent rules over the same operation → *modal-verb rule*
  - a measurable constraint rather than a behavior (latency, limits, a11y) → a rule with a number, in Non-functional requirements
- **Make results observable** — a status code, a stored value, a visible state, an emitted event. Avoid "works correctly" / "handles it".
- **Don't force Gherkin.** Given/When/Then is the default for behavior, not a house style for everything. Filler preconditions ("Given the system is running"), or a scenario per field in a 12-field validation set, are signs the wrong format was chosen — collapse those into a modal-verb rule plus an examples table.

### The examples table is a supplement, not a third format

An examples table is **not a criterion**. It is an enumeration attached to one, used when the same rule must hold across many inputs and writing a criterion per input would be noise. The criterion is still the sentence above the table; the rows are instances of it. This is Gherkin's own Scenario Outline + Examples relationship, and it works the same way under a rule-list entry.

Attach one to either format. Under a rule:

`The upload endpoint should respond as follows:`

| Input | Expected |
|---|---|
| `image/png`, 4 MB | `201`, record stored |
| `image/png`, 11 MB | `413`, `FILE_TOO_LARGE` |
| `application/pdf`, 1 MB | `415`, `UNSUPPORTED_TYPE` |
| no file part | `400`, `FILE_REQUIRED` |

Or under a Given/When/Then, with the varying values pulled into the rows:

`Given a file of <type> and <size>, when it is uploaded, then the endpoint responds <status> with <code>.`

**A second reason to reach for one.** Sometimes stating a rule precisely enough to test would name the technique: "differs by one character" implies edit distance; "the domain below the public suffix" implies the Public Suffix List. Two rules collide there — *no unquantified vague words* demands the precision, *what and why, not how* forbids the naming. An examples table resolves both: enumerate the cases and let the rows be the definition. The sentence stays at the level the reader needs, the boundary is exact and checkable, and the technique remains the team's choice. When a case is genuinely contested, add the row rather than sharpening the sentence into an algorithm.

Rules for using one:

- **Never a bare table.** A table with no rule sentence above it states cases without stating what they are cases *of*: nobody can tell whether a missing row is out of scope or forgotten, and the rows cannot be generalized to inputs the table does not list.
- **Keep it inside its criterion.** The table is indented under that criterion's bold summary line, at the criterion's own text column — not pulled out to the outer level. Out there it belongs to no criterion, and a reader scanning the numbered list cannot tell which rule the grid is enumerating.
- **The rule is stated once, and only once.** If the rule is repeated in every row, the table is earning nothing — that is a rule list wearing a grid.
- **Rows vary values, not rules.** Every row exercises the *same* rule with a different input. A row that is interesting because it demonstrates a *different* rule belongs under that rule instead. One grid holding two rules makes coverage unassessable — you cannot tell whether a missing combination is out of scope or overlooked — and points a failing row at the wrong subsystem. **The tell is a "because" clause.** If a row has to explain *why* it behaves that way before it makes sense under the stated rule, that explanation is a second rule. `sub.example.com → rejected — subdomain of a listed domain` explains itself; `example.com → rejected` does not need to.
- **Normalization is its own criterion, stated first.** When input must be parsed, trimmed, lowercased, canonicalized, or otherwise reduced before a rule can apply, that reduction is a separate criterion with its own table mapping *raw input → the value the rule then sees*; the rule's table varies only the reduced value. Folded into one grid, the reduction is a rule the sentence above the table never states, and its own edge cases stay invisible — subaddressing, trailing dots, punycode, a value that merely *contains* a matched one. Those edge cases are where the defects usually are, which is why the split is worth the extra criterion.
- **Every row independently checkable** — a concrete input and a concrete observable result, same as any criterion.
- **Rows are examples, not the whole contract.** If behavior outside the listed rows matters, the rule sentence has to say what happens there; a table alone cannot carry a default.

## Bug-report standards

- **Reproduction is the deliverable.** Numbered, minimal, deterministic steps. A bug that cannot be reproduced cannot be verified as fixed.
- **Expected vs Actual must be explicit and specific** — state the actual result in *Summary*, including exact error text, status codes, and payloads; state the expected result as the first testable *Acceptance Criterion*. This connects the observed failure to its user impact and makes the intended behavior part of the verification contract.
- **Environment** — version/build, platform, and any account/role specificity.
- **Evidence** — logs, stack traces, screenshots, correlation IDs.
- **Severity ≠ Priority.** Severity is technical/user impact (blocker → minor); Priority is scheduling urgency and is usually the tracker's own field. State severity and impact (reach + workaround) in the body.
- **AC for a bug** = the repro no longer triggers the defect **and** a regression test locks it in.

## Definition of Ready (DoR) vs Definition of Done (DoD)

- **DoR** — an item is ready to be worked when: value is clear, acceptance criteria exist, dependencies are known, scope is bounded, and it is estimable. DoR is a gate on the *finished item*, checked in workflow step 4 before it is delivered — not merely a prompt for the step 2 questions. An item that fails DoR still gets delivered (a draft beats silence), but say which condition it fails and what would settle it, so nobody picks up work that is not ready. Acceptance criteria existing *and being testable* is the condition that fails most often, and the only one the author can always fix.
- **DoD** — an item is done when the shared quality bar is met: AC demonstrated, tests added/passing, docs updated, reviewed, merged, and deployed to the target environment. The templates embed a baseline DoD; adapt it to the team's.
- **Where the DoD lives varies by type**, so check for the right one rather than for a section named *Definition of Done*:

  | Type | Its completion contract |
  |---|---|
  | Story / Task | An explicit *Definition of Done* section |
  | Spike | The *Done When* gate (questions answered or timebox reached) |
  | Bug | Its acceptance criteria — repro no longer triggers, plus a regression test |
  | Epic | None of its own; an epic is done when its child stories are |

## Avoiding ambiguity

Replace vague adjectives with measurable definitions. Common offenders and fixes:

| Vague | Make it concrete |
|---|---|
| fast / performant | p95 latency < N ms; completes within N s |
| large / many | up to N items / N MB |
| secure | specific control: authz rule, encryption at rest, input validation |
| user-friendly / intuitive | a concrete, observable interaction or acceptance test |
| handle gracefully | the exact behavior: which error, which status, which fallback |
| etc. / and so on | enumerate the cases, or state the rule that generates them |
| should / ideally | decide: is it a requirement (must) or out of scope? |

Every row above is an **unknown in disguise**: the author had a value in mind and didn't write it, or never had one. Neither is resolved by picking a number silently. Propose the concrete version, say it is a proposal, and let the user confirm, correct, or defer it to a `> TODO:` (see "Handling unknowns" in `SKILL.md`).

**Three landings for an unknown** — every one must end in exactly one of them:

| Landing | When | How it appears in the item |
|---|---|---|
| Answered | The user supplies the real value | Normal content; nothing marked |
| Assumed | The user accepts your proposal | Normal content + one line under *Open Questions & Assumptions* |
| Deferred | Cannot be settled at authoring time | `> TODO: <question>` at the point of use, and in *Open Questions & Assumptions* |

A fourth landing — guessed and unmarked — is the failure mode this exists to prevent. A wrong assumption that is visible gets corrected in refinement; the same assumption unmarked ships as a wrong feature.

## Splitting large items

When a story is too big (fails **S**), split by *vertical slices* that each deliver value — not by technical layer. Useful patterns (SPIDR):

- **S**pike — carve out the unknown as a separate time-boxed investigation.
- **P**aths — split by workflow/branch (happy path first, then variations).
- **I**nterfaces — split by client, platform, or input format.
- **D**ata — split by data type, range, or source.
- **R**ules — implement core business rules first, elaborations later.

Avoid horizontal splits ("build the DB layer", "build the API layer") — none is independently valuable.

## Anti-patterns

Each of these produces an item that survives a casual read and fails in use. The *tell* is what to look for in a draft; *instead* is what the item should be.

- **Horizontal slices.** Splitting by technical layer — "build the DB layer", "build the API layer", "wire up the frontend" — so no item is independently valuable and nothing is demonstrable until the last one lands.
  - **Tell:** the children read as a stack diagram; none could ship alone.
  - **Instead:** slice vertically (SPIDR). If a piece genuinely has no user-facing value, confirm it is infrastructural work and not a story cut the wrong way — see the INVEST failure routing above.

- **Task decomposition dressed up as scope.** Scope or breakdown that lists *activities* — "design the schema", "write the endpoint", "add tests", "update docs" — instead of outcomes. Activity lists look like planning and carry no acceptance: every line can be complete while nothing usable exists.
  - **Tell:** the entries are verbs the team performs, not states the system reaches.
  - **Instead:** state the outcome. How it gets built is the team's plan and lives in the team's tooling, not in the item.

- **Percent-complete status.** Reporting an item as "80% done". Percentages measure effort spent rather than value delivered, and the last fraction holds most of the risk — which is why 80% can persist for weeks.
  - **Tell:** progress expressed as a number instead of as criteria met.
  - **Instead:** binary acceptance criteria. Partial progress is visible as *which criteria pass*. An item big enough to need a percentage is big enough to split.

- **A package too large to demonstrate.** An item or epic whose first demonstrable output is far off. **If nothing can be shown within one or two sprints — roughly a month — it is too big**, however coherent it looks on paper. Long gaps before feedback are where the wrong thing gets built.
  - **Tell:** you cannot name what would be shown at the next review.
  - **Instead:** split until the first slice is demonstrable inside that window, and order the slices so the riskiest assumption is tested first.

- **Acceptance criteria written as a specification document.** AC that grow into an exhaustive design — every field, every internal call, every branch — on the belief that more detail is more precision. It removes the team's design latitude, goes stale on the first change, and buries the few criteria that actually decide "done".
  - **Tell:** criteria describing internals rather than observable behavior, or a scenario per field.
  - **Instead:** criteria are observable outcomes at the system boundary. Detail that *constrains* goes in *Details*; a real design needs a design doc, linked.

- **Treating the signed baseline as immutable.** Freezing the item at approval and treating later change as a discipline failure. Writing small items with explicit unknowns exists precisely to learn and adjust; an item that cannot change converts everything learned during the work into either silent scope creep or a knowingly wrong delivery.
  - **Tell:** "that's not what the ticket says" used to end a discussion rather than start one.
  - **Instead:** the item is negotiable (INVEST **N**) — the outcome and its acceptance are the commitment, not the wording. Amend it when learning invalidates it, and record what changed and why.

- **Filler acceptance criteria.** AC that are present but are not a contract: "works as expected", "no regressions", "code reviewed" — the same lines on every ticket. They satisfy a template and verify nothing.
  - **Tell:** a criterion that would read identically on an unrelated item.
  - **Instead:** every criterion names something specific to *this* change that a reviewer could check without asking the author.

- **The umbrella bug.** One ticket collecting several defects because they surfaced together or share a screen. It cannot be reproduced as a unit, verified as fixed, or closed while any part remains.
  - **Tell:** repro steps containing "also", or a summary describing more than one failure.
  - **Instead:** one defect per bug, each with its own repro and regression test. Link them if they share a cause.

- **The item that lives in its comments.** The description goes stale while the real decisions accumulate in a thread, so the item no longer states current truth and every reader has to reconstruct it.
  - **Tell:** the newest comment contradicts the description.
  - **Instead:** fold decisions back into the body. The item is the current contract; the thread is how it got there.

## Quality checklist (used in workflow step 4)

- [ ] Title fits its type — imperative outcome for story/task, the symptom for a bug, the question for a spike, the capability for an epic — with no bracket/scope tag.
- [ ] The title names a state that becomes true and closes the item, not an ongoing area of work ('Search improvements', 'Payments work').
- [ ] The type is correct (story/bug/task/spike/epic) for the work.
- [ ] Story has a real "so that" benefit — outside the capability, not a restatement of it — and a specific persona (or it is correctly a task).
- [ ] Story voice appears only on a story — no `As a … I want … so that …` on a task, spike, or epic; a task's reason sits in *Objective / Why*.
- [ ] The why section reads for a non-technical stakeholder — no class/service/library names or unexplained jargon; any technical term is translated into risk, cost, time, reliability, compliance, or user impact.
- [ ] The intended behavior is stated once, in Acceptance Criteria; narrative sections carry background and constraints, and a bug's Summary records the observed behavior and its impact.
- [ ] The item specifies *what* and *why*, not *how* — constraints the team must honor are recorded; design decisions the team should make (routes, schemas, libraries, file-level plans) are left open unless they were already fixed elsewhere. Where precision would otherwise name an algorithm, an examples table carries the contract and the rule sentence stays technique-neutral.
- [ ] Acceptance criteria are present, testable, and cover happy path + key edge/error cases; rule-style criteria use a modal verb (should / should not / must).
- [ ] If the item's value is prevention, the criteria name the attempt being blocked, the nearest legitimate case that must still succeed, and the behavior when the control is unavailable or its data is stale.
- [ ] Acceptance criteria are a numbered list, not checkboxes; checkboxes appear only in *Definition of Done* / *Done When* / *Child Stories*.
- [ ] Each criterion is a Given/When/Then or a modal-verb rule, whichever fits it — no filler Givens, no scenario-per-field; Gherkin sits in a fenced `` ```gherkin `` block opening with a `Scenario:` line, one step per line indented beneath it.
- [ ] Criteria running past ~30 words use a bold one-line summary with the detail indented beneath, at the criterion's own text column.
- [ ] Any examples table is attached to a stated rule that its rows instantiate, never standing alone as a criterion; every row exercises that same rule (a row needing a "because" clause is a second rule), and any normalization the rule depends on is its own criterion stated first.
- [ ] Scope and out-of-scope are stated — spike excepted, whose timebox, questions, and areas to investigate are its bounds.
- [ ] No unquantified vague words remain (see the table above).
- [ ] Dependencies/links are captured; unknowns are explicit `> TODO:` markers, not guesses.
- [ ] Every unknown landed as answered, assumed-and-noted, or deferred to a `> TODO:` — none silently guessed; assumptions are listed with the delivered item.
- [ ] Structured detail (config, data, validation, endpoints) is in tables, not prose.
- [ ] Examples tables sit inside their criterion, indented to its text column under its bold summary line — not pulled out to the outer level, and not indented four or more columns past it (that renders as a code block).
- [ ] The item is a vertical slice — it delivers observable value or a usable increment on its own; it is not one technical layer of a larger item ('the API layer', 'the DB layer') relabelled as a Task.
- [ ] The item is small enough to estimate, or a splitting/Spike note is included; something demonstrable exists within one or two sprints (~a month), not only at the end.
- [ ] Nothing on the Anti-patterns list applies — in particular no horizontal slices, no activity list standing in for scope, no filler criteria, and no AC that has grown into a specification.
- [ ] The completion contract for that type is present (story/task: *Definition of Done*; spike: *Done When*; bug: acceptance criteria; epic: its child stories).
- [ ] Definition of Ready holds: value clear, acceptance criteria present and testable, dependencies known, scope bounded, estimable. If one fails, that is stated on delivery rather than left for the assignee to discover.
