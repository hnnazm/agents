---
name: team-artifacts
description: Use whenever writing or updating any .team/<initiative>/ artifact (brief, prd, ux-spec, design, tasks, test-plan, security-review, review, triage, acceptance, deployment, docs, state, ticket). Provides the canonical template for each artifact so every initiative produces identically-shaped documents.
version: 0.1.0
# Model-facing; roles preload it. Hidden from the / menu.
user-invocable: false
---

# Team artifacts

Every `.team/<initiative>/` artifact starts from its template in `templates/`.
Templates are the contract between roles — identical shape on every initiative,
regardless of model or platform.

## Rules

1. **Copy the template, then fill it.** Read `templates/<artifact>.md` (relative
   to this skill) and use it verbatim as the skeleton.
2. **Never drop a section.** If a section doesn't apply, keep the heading and
   write `N/A — <one-line reason>`. Missing sections are indistinguishable from
   forgotten work.
3. **Replace every `<placeholder>`.** Leftover angle-bracket placeholders mean
   the artifact is not done.
4. **Delete the `<!-- ... -->` instruction comments** once filled.
5. **Gate artifacts must end with the verdict line** exactly as the template
   shows: `VERDICT: PASS` or `VERDICT: FAIL — <reason>` (triage uses
   `RECOMMENDATION: FIX-NOW | SCHEDULE | WONT-FIX | NEEDS-INFO`). No prose after
   it. A missing or malformed verdict line is treated as FAIL.
6. **Be concise.** Artifacts are working documents read by other roles with
   limited context — short and complete beats long and partial.

## Template index

| Artifact | Template | Written by |
|---|---|---|
| `brief.md` | `templates/brief.md` | business-analyst |
| `prd.md` | `templates/prd.md` | product-manager |
| `ux-spec.md` | `templates/ux-spec.md` | ux-designer |
| `design.md` | `templates/design.md` | tech-lead |
| `tasks.md` | `templates/tasks.md` | tech-lead (updated by developer) |
| `test-plan.md` | `templates/test-plan.md` | qa-tester |
| `security-review.md` | `templates/security-review.md` | security-reviewer |
| `review.md` | `templates/review.md` | code-reviewer |
| `triage.md` | `templates/triage.md` | triager |
| `acceptance.md` | `templates/acceptance.md` | product-manager (verify mode) |
| `deployment.md` | `templates/deployment.md` | devops-engineer |
| `docs.md` | `templates/docs.md` | technical-writer |
| `ticket.md` | `templates/ticket.md` | orchestrator (at intake) |
| `state.md` | `templates/state.md` | orchestrator (updated every stage) |
