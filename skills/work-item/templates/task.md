<!--
TASK TEMPLATE — technical work with no direct user-facing behavior (chore, refactor, infrastructure, tooling, migration, dependency bump). Essentials: the objective and how "done" is judged.

NOT a home for one layer of a story. A Task is work that is genuinely infrastructural, not the API/DB/UI half of something a user asked for — Tasks carry no value test, so filing a horizontal slice here hides a bad split that nothing downstream will catch. If it is a layer, re-slice the story vertically.

Before delivering, confirm Definition of Ready: objective clear, acceptance criteria present and testable, dependencies known, scope bounded, estimable. If one fails, say which when handing the item over.
-->

# <imperative summary of the work>

## Objective / Why
<!-- What technical outcome this achieves and why it is worth doing now (e.g. reduces risk, unblocks a story, pays down debt, cuts cost). -->

## Description / Approach
<!-- What must change, and the constraints on changing it — not a prescribed implementation. Name the components or services in scope, and any migration or rollback consideration that binds the work. Name specific files only when they ARE the task (delete this file, bump this manifest, rename this symbol); otherwise leave the how to the assignee. A sketch, not a design doc — enough to start and to sanity-check the direction. If it needs architecture, tradeoffs, or a data model, that is a design doc; link it instead of inlining it here. Verifiable outcomes belong in Acceptance Criteria, not here. -->

## Acceptance Criteria
<!-- "Done when…" — concrete, verifiable outcomes. -->
- [ ] <observable outcome 1>
- [ ] <observable outcome 2>
- [ ] No regression in <affected behavior>; existing tests pass.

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
