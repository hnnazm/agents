<!--
BUG TEMPLATE — something is broken and must be fixed. Capture reliable reproduction steps, the actual result, the expected result, and the environment. State the actual result in the Summary and the expected result in the Acceptance Criteria. Without reliable repro steps, ask before drafting.
-->

# <what is broken, in one line>

## Summary
<!-- State the broken behavior and its user-visible impact, including what the steps below produce. Include exact error text, status codes, or payloads. -->

## Environment
<!-- Where it reproduces. Include only what is relevant. -->

| Field | Value |
|---|---|
| Environment | <prod / staging / local> |
| Version / build | <version or commit> |
| Platform | <OS / browser / device / API client> |
| Account / role | <if user-specific> |

## Steps to Reproduce
1. <step>
2. <step>
3. <step>

## Evidence
<!-- Logs, stack trace, screenshots, request/response payloads, correlation IDs. Attach files in the tracker; reference them here. Keep any > TODO: marker OUTSIDE the fence below: inside a code block it is not a marker any more, just text, and it ships unnoticed. -->

> TODO: <evidence still to attach, and where it currently lives>

```
<the relevant log lines / stack trace, trimmed to what shows the defect>
```

## Severity / Impact
<!-- How bad and how widespread. Severity = technical impact; separate from the tracker's Priority field. Quantify reach where possible. -->
- Severity: <blocker / critical / major / minor>
- Impact: <who is affected, how many, is there a workaround?>

## Acceptance Criteria
<!-- Numbered, so each can be cited when the fix is verified. Start with the expected behavior that the steps above must produce, stated observably. -->

1. Following the steps above produces <the expected observable result: status, stored value, visible state>.
2. A regression test covers this scenario.
3. <any related edge case that must also hold>

## Scope
<!-- For a bug the in-scope half is usually just the defect; the out-of-scope half is what earns its place — the ceiling this fix must hold to, the adjacent defects it does not cover, the rework it is not a licence for. A defect whose fix is architectural attracts scope creep precisely because "fix the bug" sounds self-bounding. -->

**In scope**
- <the defect above, and the regression test that locks it in>

**Out of scope**
- <adjacent defects, limits this fix is not required to exceed, refactors this is not a licence for>

## Suspected Cause
<!-- Optional. Any lead on the root cause or the offending change/component. -->
> TODO: remove if unknown

## Open Questions & Assumptions
<!-- Optional but preferred over a silent guess. Anything unconfirmed — a reproduction detail, the affected version, expected behavior the spec does not state. Delete if none. -->
- > TODO: <open question, and who can answer it>
- Assumption: <what was assumed> — <why>.

## Links
- Related tickets / PRs: <link or "none">
