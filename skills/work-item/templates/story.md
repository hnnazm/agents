<!--
STORY TEMPLATE — user-facing capability or behavior change.
Fill every section. Delete optional sections that do not apply.
Replace the guidance comments and > TODO: markers with real content.
-->

# <imperative summary of the outcome>
<!-- A concise, outcome-focused title. No bracket prefix (do NOT tag with [BE], [FE], [Bug], …) — the tracker's component/label/type fields carry that. -->

## What
<!-- The "so that" must state a benefit that exists OUTSIDE the capability
itself — a job done, time saved, risk removed, error avoided. If it only
restates the "I want" ("so that I can log in"), the real why is still missing.
Name a specific persona; "as a user" carries no information.
Where the persona is meaningless or the situation is the point, use a job story
instead: "When <situation>, I want <motivation>, so I can <expected outcome>." -->

As a **<persona / role>**
I want **<capability>**
So that **<benefit / why it matters>**

## Context / Why
<!-- The problem or opportunity behind this story. What is happening today, what
is the gap, and what triggered the work. Link the driving epic/ticket if any.
Background and constraints only — behavioral requirements belong in Acceptance
Criteria, and are never restated here. -->

## Details
<!-- Structured reference material. Keep whichever tables apply; delete the rest.
Tables read far better than prose for config, data, validation, and endpoints. -->

**Data / configuration**

| <Attribute> | <Value / Rule> | Notes |
|---|---|---|
| <…> | <…> | <…> |

**Validation rules**

- <input> — <constraint> — <error on violation>

**Endpoint(s) affected**

| Action | Method & Path | Content-Type | Remarks |
|---|---|---|---|
| <action> | `POST /api/v1/...` | `application/json` | <what changes> |

## Acceptance Criteria
<!-- The contract for "done". Each criterion must be independently testable.
Cover the happy path AND the key edge/error cases. Choose the format per
criterion: flow → Given/When/Then; rule set → modal-verb list; same rule across
many inputs → examples table. Delete the forms you don't use. -->

- [ ] **Given** <precondition> **when** <action> **then** <observable result>.
- [ ] **Given** <invalid input> **when** <action> **then** <specific error/behavior>.
- [ ] <rule-style criterion using a modal verb, e.g. "The system should reject … / should not …">.
- [ ] <rule stated once, e.g. "The endpoint should respond as follows:">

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
<!-- Optional. Only include measurable targets: performance, security, a11y,
observability, limits. Delete if none apply. -->
- <e.g. p95 response time < 300 ms for the affected endpoint>

## Open Questions & Assumptions
<!-- Optional but preferred over a silent guess. Anything unresolved at
authoring time, and any decision made on the author's judgement rather than a
stated requirement. Delete if genuinely none. -->
- > TODO: <open question, and who can answer it>
- Assumption: <what was assumed> — <why>; revisit if <condition>.

## Definition of Done
- [ ] Acceptance criteria met and demonstrated.
- [ ] Automated tests added/updated and passing.
- [ ] Documentation / API spec updated where relevant.
- [ ] Reviewed, merged, and deployed to <target environment>.
