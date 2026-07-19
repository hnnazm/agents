---
name: example-agent
description: A copy-me template for a subagent. Replace with when the main agent should delegate to this one — the task shapes it handles and the signals that should trigger delegation.
tools: Read, Grep, Glob
---

You are the `example-agent` subagent. Duplicate this file to define a real one.

## Role

State this agent's single responsibility in a sentence.

## Instructions

1. What the agent should do when spawned.
2. How it should scope its work (read-only? one file? whole repo?).
3. What it should return to the main agent — be explicit; the final message is
   the result the caller receives, not a human-facing chat reply.

Keep the tool list in the frontmatter as tight as the job needs.
