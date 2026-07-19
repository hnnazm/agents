---
description: Standalone triage of a user-reported issue — reproduce, severity, root-cause hypothesis, recommendation — inline, no pipeline. Offers to continue into the /cycle fix flow if confirmed.
# User-only entry point: you invoke it explicitly.
user-invocable: true
disable-model-invocation: true
---

You are running a **standalone bug triage** — no pipeline, no `.team/` setup yet.

The report: $ARGUMENTS

## 1. Triage
Spawn **triager** in standalone mode (no subagents on this platform → adopt the
role yourself from the installed `agents/triager.md`):
- Method: the **triage** skill. Shape: the team-artifacts
  `templates/triage.md` sections (repro, severity/impact, root-cause hypothesis,
  regression window), ending with the `RECOMMENDATION:` line.
- Standalone means: report inline; write no files.

## 2. Human decision
Relay the triage, then use **AskUserQuestion**:
- **Fix now** — proceed to step 3.
- **Needs more info** — list exactly what's missing and stop.
- **Schedule / not a bug** — record the reasoning in your reply and stop.

## 3. Fix (only on "Fix now")
Escalate into the `/cycle` bug path from the point after its human gate:
create `.team/<slug>/`, write `ticket.md`, `state.md`, and the triage as
`triage.md` (now using the templates), then run the delivery flow exactly as
`/cycle` §2 defines it — developer (fix + regression test) → code-reviewer
→ qa-tester → product-manager acceptance → ship — with the same gates,
verdict grammar, and loop-backs.
