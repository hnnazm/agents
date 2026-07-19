# Work-item best practices

Detailed standards behind the `work-item` skill. Consult while drafting
(workflow step 3) and self-checking (step 4).

## Title conventions

- Format: `<imperative summary of the outcome>` — a plain, concise title with no
  bracket prefix. Do not tag the title with an area/scope (`[BE]`, `[FE]`, `[API]`,
  …) or type (`[Bug]`, `[Task]`, …); the tracker's own component/label/type fields
  carry that metadata.
- Use the imperative mood and describe the *outcome*, not the mechanism.
  - Good: `Validate uploaded image file ID on MTID creation`
  - Weak: `Add if-check in MtidService.create()` (mechanism, not outcome)
- Keep it under ~80 characters. If the title needs "and", it is probably two items.

## INVEST — the test for a good story

A well-formed story is:

- **I**ndependent — deliverable on its own, minimal ordering dependencies.
- **N**egotiable — states the intent, leaves room for implementation discussion.
- **V**aluable — delivers observable value to a user or the business (the "so that").
- **E**stimable — clear enough that the team can size it. If not, write a Spike first.
- **S**mall — fits comfortably in one iteration; split if it does not.
- **T**estable — has acceptance criteria that can be objectively verified.

If a story fails **V**, it is likely a Task. If it fails **E**, precede it with a Spike.
If it fails **S**, split it (see Splitting below).

## Story format, and what it does not cover

The `As a … I want … so that …` form (Connextra) is the default, but it is only
the *card* in Ron Jeffries' three Cs — Card, Conversation, Confirmation. It was
designed as a placeholder for a conversation, not as the whole specification. A
written ticket has no conversation attached, so the card alone is never enough:
the ticket must carry what that conversation would have supplied. That is the
job of *Context / Why* (situation, trigger, constraints, prior decisions) and
*Acceptance Criteria* (the confirmation).

- **Connextra** — `As a <persona>, I want <capability>, so that <benefit>.`
  Default. Requires a *specific* persona; "as a user" carries no information.
- **Job story** — `When <situation>, I want <motivation>, so I can <outcome>.`
  Use when the persona is meaningless (backend, platform, internal tooling) or
  when the triggering situation, not the role, is what matters.
- **Feature-injection order** — `In order to <value>, as a <role>, I want
  <capability>.` Value-first phrasing; useful when the "why" is suspected to be
  weak, because it fails loudly.

Two failure modes to check for:

- **Tautological "so that"** — `I want to log in, so that I can log in.` The
  benefit must exist outside the capability: a job completed, time saved, risk
  or error avoided, a decision enabled.
- **Requirements restated in prose.** Behavioral requirements belong in
  Acceptance Criteria, once. A parallel `The system shall…` list (IEEE-830
  style) beside a set of AC duplicates the contract in two formats — they drift,
  and no reader can tell which one is authoritative. Narrative sections carry
  background and constraints; AC carry behavior.

## Writing testable acceptance criteria

Acceptance criteria (AC) are the contract for "done". They must be verifiable by
someone other than the author.

- **One behavior per criterion.** Compound criteria hide untested cases.
- **Cover more than the happy path.** Include invalid input, permission/authz
  failures, empty/boundary values, and error responses.
- **Three proven formats:**
  - *Given/When/Then (Gherkin)* — best for behavioral flows:
    `Given a valid file ID owned by the user's group, when the MTID is created, then the stored record references the resolved SeaweedFS path and checksum.`
  - *Rule-as-a-list* — best for validation/config sets; phrase each rule with a
    modal verb ("should" / "should not" / "must" / "must not") so the expected
    behavior is explicit:
    - `The request should be rejected with 422 when the file's module does not match the field (primaryImageFilepath should be an MTID-module file).`
    - `A file owned by a different user group should not be linked to the record.`
  - *Examples table* — best when one rule must hold across many inputs. State
    the rule once, then enumerate the cases as rows:

    `The upload endpoint should respond as follows:`

    | Input | Expected |
    |---|---|
    | `image/png`, 4 MB | `201`, record stored |
    | `image/png`, 11 MB | `413`, `FILE_TOO_LARGE` |
    | `application/pdf`, 1 MB | `415`, `UNSUPPORTED_TYPE` |
    | no file part | `400`, `FILE_REQUIRED` |

- **Choosing a format** — pick per criterion, not per ticket; one item may use
  all three:
  - a flow with a trigger and an observable outcome → *Given/When/Then*
  - a set of independent rules over the same operation → *rule list*
  - the same rule across many inputs/values → *examples table*
  - a measurable constraint rather than a behavior (latency, limits, a11y) →
    a rule with a number, in Non-functional requirements
- **Don't force Gherkin.** Given/When/Then is the default for behavior, not a
  house style for everything. Filler preconditions ("Given the system is
  running"), or a scenario per field in a 12-field validation set, are signs the
  wrong format was chosen — collapse those into a rule list or a table.
- **Make results observable** — a status code, a stored value, a visible state,
  an emitted event. Avoid "works correctly" / "handles it".

## Bug-report standards

- **Reproduction is the deliverable.** Numbered, minimal, deterministic steps.
  A bug that cannot be reproduced cannot be verified as fixed.
- **Expected vs Actual must be explicit and specific** — include exact error
  text, status codes, and payloads.
- **Environment** — version/build, platform, and any account/role specificity.
- **Evidence** — logs, stack traces, screenshots, correlation IDs.
- **Severity ≠ Priority.** Severity is technical/user impact (blocker → minor);
  Priority is scheduling urgency and is usually the tracker's own field. State
  severity and impact (reach + workaround) in the body.
- **AC for a bug** = the repro no longer triggers the defect **and** a regression
  test locks it in.

## Definition of Ready (DoR) vs Definition of Done (DoD)

- **DoR** — an item is ready to be worked when: value is clear, acceptance
  criteria exist, dependencies are known, scope is bounded, and it is estimable.
  Use DoR to decide whether to ask the interview questions in step 2.
- **DoD** — an item is done when the shared quality bar is met: AC demonstrated,
  tests added/passing, docs updated, reviewed, merged, and deployed to the target
  environment. The templates embed a baseline DoD; adapt it to the team's.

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

Every row above is an **unknown in disguise**: the author had a value in mind
and didn't write it, or never had one. Neither is resolved by picking a number
silently. Propose the concrete version, say it is a proposal, and let the user
confirm, correct, or defer it to a `> TODO:` (see "Handling unknowns" in
`SKILL.md`).

**Three landings for an unknown** — every one must end in exactly one of them:

| Landing | When | How it appears in the item |
|---|---|---|
| Answered | The user supplies the real value | Normal content; nothing marked |
| Assumed | The user accepts your proposal | Normal content + one line under *Open Questions & Assumptions* |
| Deferred | Cannot be settled at authoring time | `> TODO: <question>` at the point of use, and in *Open Questions & Assumptions* |

A fourth landing — guessed and unmarked — is the failure mode this exists to
prevent. A wrong assumption that is visible gets corrected in refinement; the
same assumption unmarked ships as a wrong feature.
| should / ideally | decide: is it a requirement (must) or out of scope? |

## Splitting large items

When a story is too big (fails **S**), split by *vertical slices* that each
deliver value — not by technical layer. Useful patterns (SPIDR):

- **S**pike — carve out the unknown as a separate time-boxed investigation.
- **P**aths — split by workflow/branch (happy path first, then variations).
- **I**nterfaces — split by client, platform, or input format.
- **D**ata — split by data type, range, or source.
- **R**ules — implement core business rules first, elaborations later.

Avoid horizontal splits ("build the DB layer", "build the API layer") — none is
independently valuable.

## Quality checklist (used in workflow step 4)

- [ ] Title is a plain imperative summary describing an outcome (no bracket/scope tag).
- [ ] The type is correct (story/bug/task/spike/epic) for the work.
- [ ] Story has a real "so that" benefit — outside the capability, not a restatement of it — and a specific persona (or it is correctly a task).
- [ ] Behavior is stated once, in Acceptance Criteria; narrative sections carry background/constraints only.
- [ ] Acceptance criteria are present, testable, and cover happy path + key edge/error cases; rule-style criteria use a modal verb (should / should not / must).
- [ ] Each criterion uses the format that fits it (flow → Given/When/Then; rule set → list; same rule over many inputs → examples table) — no filler Givens, no scenario-per-field.
- [ ] Scope and out-of-scope are stated.
- [ ] No unquantified vague words remain (see the table above).
- [ ] Dependencies/links are captured; unknowns are explicit `> TODO:` markers, not guesses.
- [ ] Every unknown landed as answered, assumed-and-noted, or deferred to a `> TODO:` — none silently guessed; assumptions are listed with the delivered item.
- [ ] Structured detail (config, data, validation, endpoints) is in tables, not prose.
- [ ] The item is small enough to estimate, or a splitting/Spike note is included.
- [ ] A Definition of Done is present and appropriate to the type.
