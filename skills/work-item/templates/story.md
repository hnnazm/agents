<!--
STORY TEMPLATE — user-facing capability or behavior change. Fill every section. Delete optional sections that do not apply. Replace the guidance comments and > TODO: markers with real content.

One vertical slice: this story delivers observable value on its own. If it is one layer of a bigger thing (the API half, the UI half), re-slice — do not file the layer as a Task to get around the value test.

Before delivering, confirm Definition of Ready: value clear, acceptance criteria present and testable, dependencies known, scope bounded, estimable. If one fails, say which when handing the item over.
-->

# <imperative summary of the outcome>
<!-- A concise, outcome-focused title. No bracket prefix (do NOT tag with [BE], [FE], [Bug], …) — the tracker's component/label/type fields carry that. -->

## What
<!-- The "so that" must state a benefit that exists OUTSIDE the capability itself — a job done, time saved, risk removed, error avoided. If it only restates the "I want" ("so that I can log in"), the real why is still missing. Name a specific persona; "as a user" carries no information. Where the persona is meaningless or the situation is the point, use a job story instead: "When <situation>, I want <motivation>, so I can <expected outcome>." -->

As a **<persona / role>** I want **<capability>** So that **<benefit / why it matters>**

## Context / Why
<!-- The problem or opportunity behind this story. What is happening today, what is the gap, and what triggered the work. Link the driving epic/ticket if any. Background and constraints only — behavioral requirements belong in Acceptance Criteria, and are never restated here. -->

## Details
<!-- Constraints the team must honor — NOT design decisions the team should make. Record what already binds the work (an existing contract, a published schema, a regulatory limit, values fixed elsewhere). Leave open what the team gets to choose: storage design, libraries, internal structure, which files to touch. Detail on the wrong side of that line reads as a requirement and silently removes the choice. Keep whichever tables apply; delete the rest — tables read far better than prose for config, data, and validation. -->

**Data / configuration**

| <Attribute> | <Value / Rule> | Notes |
|---|---|---|
| <…> | <…> | <…> |

**Validation rules**

- <input> — <constraint> — <error on violation>

**Endpoint(s) affected**
<!-- ONLY when the interface is already fixed — an existing endpoint being changed, a published contract, a client that already calls it. If this story is where the endpoint gets designed, delete this table: a route, verb, or content-type invented at authoring time reads as a requirement and takes the design decision away from the team. -->

| Action | Method & Path | Content-Type | Remarks |
|---|---|---|---|
| <action> | `POST /api/v1/...` | `application/json` | <what changes> |

## Acceptance Criteria
<!-- The contract for "done". Each criterion must be independently testable. Cover the happy path AND the key edge/error cases. If the story's value is prevention (abuse, fraud, unauthorized access, leakage), also cover the attempt being blocked, the nearest legitimate case that must still succeed, and what happens when the control is unavailable or its data is stale. Two formats, chosen per criterion: a flow with a trigger → Given/When/Then; a set of rules over the same operation → modal-verb rule list. Delete the form you do not use. -->

- [ ] **Given** <precondition> **when** <action> **then** <observable result>.
- [ ] **Given** <invalid input> **when** <action> **then** <specific error/behavior>.
- [ ] <rule-style criterion using a modal verb, e.g. "The system should reject … / should not …">.

<!-- OPTIONAL — an examples table. Not a third format and not a criterion of its own: it enumerates cases of the criterion stated directly above it, for when the same rule holds across many inputs and one criterion per input would be noise. The rule goes in the criterion; the rows are instances of it. Delete both the criterion and the table if you are not enumerating anything. Keep the table at the outer level, NOT indented under the "- [ ]": a table indented under a list item is parsed as a code block and renders as preformatted text. -->

- [ ] <the rule, stated once, e.g. "The endpoint should respond as follows:">

| <Input / Case> | <Expected result> |
|---|---|
| <…> | <…> |
| <…> | <…> |

## Scope

**In scope**
- <what this ticket delivers>

**Out of scope**
- <explicitly excluded work, to prevent scope creep>

## Dependencies & Links
<!-- Blocking/blocked-by items, related tickets, design docs, API specs. -->
- Depends on: <ticket/PR or "none">
- Related: <link>

## Non-functional requirements
<!-- Optional. Only include measurable targets: performance, security, a11y, observability, limits. Delete if none apply. -->
- <e.g. p95 response time < 300 ms for the affected endpoint>

## Open Questions & Assumptions
<!-- Optional but preferred over a silent guess. Anything unresolved at authoring time, and any decision made on the author's judgement rather than a stated requirement. Delete if genuinely none. -->
- > TODO: <open question, and who can answer it>
- Assumption: <what was assumed> — <why>; revisit if <condition>.

## Definition of Done
- [ ] Acceptance criteria met and demonstrated.
- [ ] Automated tests added/updated and passing.
- [ ] Documentation / API spec updated where relevant.
- [ ] Reviewed, merged, and deployed to <target environment>.
