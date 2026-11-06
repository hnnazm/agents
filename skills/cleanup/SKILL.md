---
name: cleanup
description: Clean up and deslop agent-authored changes after relevant tests pass and before committing. Review the diff for session-context leakage, unnecessary changes, and fixes that address an instance instead of the underlying rule. Use when preparing agent changes for a commit or when asked to clean up or deslop changes.
---

# Cleanup

## The one question

Every check below comes from a single question:

> Would this diff look the same if it had been written by someone who knows the codebase well, but never saw the ticket, the bug report or this conversation?

While you work, your context is full of the task: the ticket ID, the one example the user gave, the back-and-forth that led to the fix. That context leaks into the code in recognizable ways, and the next reader has none of it. The checks below are the leaks we know about so far. If something fails the question but matches no check, fix it anyway, then propose a new check (see "Adding a check").

## How to run

1. **Establish a green baseline.** Run the relevant tests first. If they fail or cannot run, report the evidence and resolve or explicitly disclose the blocker; do not claim cleanup is verified or commit a failing change.
2. **Get the full diff, including new files.** Inspect `git diff HEAD` and `git status --short`, reading relevant untracked files as well. For already committed task changes, identify the appropriate base branch or commit rather than assuming it is named `main`. Distinguish your changes from the user's existing work; never alter or revert their work without permission.
3. **Read the surrounding context, then go through every check in order,** against your added or modified lines. For every change, read the relevant code, tests, callers, siblings, contracts, and artifact sections — not only the diff — to identify the system's enduring rule, local conventions, and the reader or caller it serves. For prose, templates, docs, and prompts, this also means matching the artifact's voice and audience. Derive the current rule and its rationale before editing, and carry that framing across related changed files. If you notice a problem in pre-existing code, list it in the report instead of fixing it; it belongs in a separate change. Broader fixes require the user's agreement when they exceed the approved scope.
4. **Re-run the relevant tests** after your edits. If verification fails or cannot run, report it and do not claim the cleanup is verified.
5. **Report** the cleanup and verification. Commit only if separately authorized by the user or the invoking workflow; this skill alone does not authorize a commit.

## Checks

Each check has the same shape: **Look for** (what to search for), **Why** (what goes wrong if it stays), **Do** (how to fix it).

### 1. Ticket and issue references in code

- **Look for:** ticket keys (`ABC-123`), issue refs (`#4521`), or the ticket key in another form (`abc_123`) in comments, names, strings and file names.
- **Why:** these point to a system the reader may not be able to open, which may be migrated or deleted, and which describes a moment in history rather than the code as it is now.
- **Do:** delete the reference. If the comment carried a real reason, rewrite it to state that reason directly (`// mobile clients sort by createdAt`). The ticket ID goes in the branch name, commit message and PR description. Leave alone anything that only looks like a ticket key: standards IDs (UTF-8, RFC-7231, CVE IDs), and keys that are part of code by team convention (migration names, feature-flag keys). Grep how existing code handles them if you're unsure.

### 2. Change-history and conversation language

- **Look for:** comments, documentation, template instructions, prompts, user-facing strings, or names that narrate the patch instead of stating the end state ("fixed", "added for", "previously", "now returns", "no longer", "moved to", "there is no separate … section"), or that refer to the conversation ("as requested", "per the user", "per review").
- **Why:** they are only true at the moment of the change. Git history already records what changed; durable prose should explain the behavior, structure, or reason a reader needs now. In a template or prompt, migration language makes a rule sound like an exception layered over an older shape rather than the artifact's deliberate design.
- **Do:** read the surrounding artifact before rewriting. State the enduring rule positively, in the voice and level of detail that fit the file, then give the reader the reason only where it helps them apply the rule. Write it as though this had always been the intended design: `State the observed behavior in Summary; make the intended behavior a testable acceptance criterion`, not `Expected and actual results no longer have their own sections`. Delete comments that just restate the code; keep comments that explain *why* non-obvious code is the way it is.

### 3. Names that describe history

- **Look for:** tests, functions, variables or files named after the bug, the ticket or the fix (`test_created_at_bug`, `fixMissingField`, `handleNewCase`, `data2`).
- **Why:** a name is read far more often than the ticket. Once the bug is fixed, "the bug" means nothing to the reader.
- **Do:** name things by what they do or verify: `test_order_response_matches_schema`.

### 4. Debug and scaffolding leftovers

- **Look for:** print or log statements added while investigating, `breakpoint()` / `debugger`, commented-out code, temporary flags, hard-coded test values, and TODOs you added without context.
- **Why:** they were for you, not for the codebase. In production they add noise, leak data, or change behavior.
- **Do:** delete them. For a TODO you're keeping, make it self-contained (what's missing and why), and list it in the report.

### 5. Fixed the instance, not the class

- **Look for:** a fix and a test shaped around the one case that was reported. For example, the bug was "field X is missing from the response", and the test asserts only field X.
- **Why:** the next instance of the same bug (field Y going missing) passes every test. The reported case is a symptom of a broken rule.
- **Do:**
  1. State the rule that was broken, in one sentence: "every /orders response contains all fields of the Order schema." If you can't phrase it as a rule, the bug may genuinely be one-off. Say so and move on.
  2. Search for sibling code that maintains the same rule: other serializers, endpoints, or copies of the pattern you changed.
  3. Make the test guard the rule, not the instance: schema validation, full-object comparison, snapshots, or table-driven cases. Reuse an existing helper if there is one.
  4. If siblings have the same bug, fix them only when the change is within the approved scope and you can safely edit them; otherwise list the suspects in the report and ask before expanding scope. What this check prevents is *not looking*, not *failing to fix everything*.

### 6. Changes the task didn't need

- **Look for:** reformatting, reordered imports, renamed variables or refactors in code unrelated to the task; files touched while exploring and never reverted.
- **Why:** they bury the real change in noise, make review slower, and cause merge conflicts for other people.
- **Do:** revert your own unrelated changes, preserving the user's work. If you think a refactor is worth doing, mention it in the report as a follow-up.

## Adding a check

This list is meant to grow. Add a check when:

- the user corrects something in a diff that this skill should have caught, or
- you fix something during cleanup that matches no check above.

Write it in the same shape as the others (**Look for / Why / Do**), and describe the *pattern*, not the one instance you just saw. Then ask the user before adding it to this file. If they agree, append it as the next numbered check.

## Output

This skill writes no separate `.workspaces/` document; the cleaned changes are the artifact. Give a short report before any authorized commit, including the tests run and their results or blockers. Leave out any other section that has nothing in it.

```
Cleanup
- Removed: 2 ticket refs, 1 journal comment, 1 debug print
- Renamed: test_abc_123 → test_order_response_matches_schema
- Kept on purpose: "UTF-8" in encode.ts (standards ID, not a ticket)

Scope
- Rule: every /orders response matches the Order schema
- Siblings checked: OrderSummarySerializer (same bug, fixed), AdminOrderSerializer (ok)
- Test: validates the full response against the schema (was: createdAt only)

Not addressed
- /invoices uses the same hand-written mapper; likely the same class of bug
- Suggested new check: <one line, if any>
```
