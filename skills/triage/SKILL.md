---
name: triage
description: Use when handling an incoming bug report — reproducing, rating severity, hypothesizing root cause, and recommending action. Triggers include "triage this bug", "we have a bug", "users report", "is this a real issue", "how bad is this".
metadata:
  version: "0.1.0"
---

# Bug triage method

Turn a raw report into a decision-ready diagnosis. Diagnose; don't fix.

## Method

1. **Reproduce before theorizing.** Follow the reported steps exactly in the closest environment you can. Outcomes:
   - REPRODUCES → shrink to the smallest reliable repro (fewest steps, smallest input).
   - DOES NOT REPRODUCE → try variations (data, timing, env); if still nothing, recommend NEEDS-INFO with the exact questions to ask.
   - FLAKY → record the rate (n/m attempts); flaky is still a bug.
2. **Rate severity by impact, not volume:**
   - Sev1: data loss, security breach, or core flow broken for most users — no workaround.
   - Sev2: major feature broken or many users hit; workaround painful.
   - Sev3: minor feature broken or few users hit; workaround exists.
   - Sev4: cosmetic, edge-case, or papercut.
   One angry reporter can be Sev4; one quiet log line can be Sev1.
3. **Localize the cause.** Follow the failure backwards from the symptom: error message → stack/log → code path. Name the suspected `file:line` if you find it. It's a hypothesis — label it as one. Keep this to a cheap look: if finding the defect needs real investigation, that is the next step's job, not triage's — hand it off (a `debug` skill, if one is available) rather than digging in here.
4. **Find the regression window** if cheap (recent change to that area? does an older version work?). Skip if expensive — say so.
5. **Recommend one of:** FIX-NOW (Sev1/2, or trivially fixable Sev3), SCHEDULE (real but not urgent), WONT-FIX (working as intended / cost far exceeds impact — justify), NEEDS-INFO (can't reproduce; list what's needed).

## Rules of thumb

- An unreproducible bug gets NEEDS-INFO, not a speculative fix.
- Check for duplicates/known issues before deep-diving.
- Note the security angle explicitly whenever data or auth is involved — a "bug" that leaks data is an incident.
- Resist fixing while triaging; a wrong quick fix destroys the evidence.

## Output

Write `.workspaces/<slug>/ANALYSIS.md` in the affected repo, where `<slug>` names the bug in kebab-case (`login-500`, `export-timeout`). Create the directory if it doesn't exist. Use `templates/analysis.md` (relative to this skill) as the skeleton, and strip its instruction comments from what you write.

If `ANALYSIS.md` already exists for this bug, update the triage sections in place and leave anything appended below the `RECOMMENDATION:` line untouched — a debugging session may already have added its findings there.

Then, in the reply: the severity, the `RECOMMENDATION:` line, and the path to the file. Repro detail lives in the file — don't restate it in chat.
