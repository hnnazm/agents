<!--
TASK TEMPLATE — technical work with no direct user-facing behavior (chore, refactor, infrastructure, tooling, migration, dependency bump). Essentials: the objective and how "done" is judged.

NOT a home for one layer of a story. A Task is work that is genuinely infrastructural, not the API/DB/UI half of something a user asked for — Tasks carry no value test, so filing a horizontal slice here hides a bad split that nothing downstream will catch. If it is a layer, re-slice the story vertically.

Before delivering, confirm Definition of Ready: objective clear, acceptance criteria present and testable, dependencies known, scope bounded, estimable. If one fails, say which when handing the item over.
-->

# <imperative summary of the work>

## Objective / Why
<!-- What outcome this achieves and why it is worth doing now (e.g. reduces risk, unblocks a story, pays down debt, cuts cost).

Write it for a NON-TECHNICAL reader — a stakeholder or PM should understand what is at stake without knowing the codebase. No class, service, or library names; no unexplained jargon. Where a technical term is unavoidable, say what it costs or enables in business terms: risk, cost, time, reliability, compliance, user impact. The technical shape of the work belongs in Description / Approach below.

No story voice here. A Task has no user-facing benefit to claim, so "As a … I want … so that …" can only be filled falsely or by an item that should have been a Story. Where the task does have one specific internal beneficiary (on-call engineer, release manager, data analyst), a job story is the honest form: "When <situation>, I want <motivation>, so I can <outcome>." -->

## Description / Approach
<!-- What must change, and the constraints on changing it — not a prescribed implementation. Name the components or services in scope, and any migration or rollback consideration that binds the work. Name specific files only when they ARE the task (delete this file, bump this manifest, rename this symbol); otherwise leave the how to the assignee. A sketch, not a design doc — enough to start and to sanity-check the direction. If it needs architecture, tradeoffs, or a data model, that is a design doc; link it instead of inlining it here. Verifiable outcomes belong in Acceptance Criteria, not here. -->

## Acceptance Criteria
<!-- "Done when…" — concrete, verifiable outcomes, numbered so each can be cited in review ("AC 2 fails"). Same shape as a story's: ~30 words per line; anything longer becomes a **bold one-line summary** with its detail — an elaboration, a table, or a fenced ```gherkin block opening with a "Scenario: <name>" line — indented beneath it, lined up with the criterion's own text. -->

1. <observable outcome 1>
2. <observable outcome 2>
3. No regression in <affected behavior>; existing tests pass.

## Scope

**In scope**
- <what this task covers>

**Out of scope**
- <explicitly excluded>

## Dependencies & Links
- Depends on: <ticket/PR or "none">
- Related: <link>

## Open Questions & Assumptions
<!-- Optional but preferred over a silent guess. Unresolved questions, and decisions made on judgement rather than a stated requirement. Delete if none. -->
- > TODO: <open question, and who can answer it>
- Assumption: <what was assumed> — <why>.

## Definition of Done
- [ ] Change implemented and reviewed.
- [ ] Tests / checks added or updated and passing.
- [ ] Rollout/rollback considered; docs updated where relevant.
- [ ] Merged and deployed to <target environment>.
