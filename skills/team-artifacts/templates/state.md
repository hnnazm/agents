# State: <initiative>

- Entry point: </build | /cycle> · Type: <feature | bug>
- Status: <IN-PROGRESS | BLOCKED — reason | DONE | STOPPED — reason>

## Stages
<!-- The orchestrator lists ITS pipeline's stages here at setup (in order,
including conditional ones marked (skipped: reason) when bypassed), then checks
each off as its Definition of Done / gate verdict is met. This file is the
single source of truth for resume: on restart, resume from the first unchecked
stage. Update this file after EVERY stage transition, gate verdict, and human
decision. -->
- [ ] <stage — role → artifact>

## Gate rounds
<!-- Count loop-back rounds per gate. Cap ~3, then escalate. -->
| Gate | Rounds | Last verdict |
|---|---|---|

## Human decisions
<!-- Record every human-gate answer verbatim. -->
| Gate | Decision | Note |
|---|---|---|

## Log
<!-- One line per event, newest last: "stage done", "gate FAIL → dev", etc. -->
-
