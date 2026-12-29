---
name: tmux-subagents
description: Use before delegating any work to a subagent — "use a subagent", "spawn agents", "fan out", "run these in parallel", "get an independent review", or whenever a task splits into independent pieces or a side investigation would flood the context. Runs each subagent as a headless agent CLI (Claude Code, Pi) in its own tmux window, and works the same on platforms with and without built-in subagents. Not for work you can finish in a few tool calls yourself.
compatibility: Requires tmux, Bash 3.2 or later, and at least one supported agent CLI that is logged in.
metadata:
  version: "0.1.0"
---

# Subagents in tmux

Each subagent is a separate agent process in its own tmux window. It starts with an empty context, does one job, and hands back one final answer. The user can see every running child in tmux.

`scripts/subagent` in this skill's directory does the work. Call it by absolute path; below it is written `subagent`.

## Delegate

```bash
id="$(subagent spawn --name auth-scan -- 'Find every place that reads the session cookie. Report file:line and what each one does.')"
subagent wait "$id"
subagent result "$id"
```

- For a long brief, or one with quotes and code in it, pass `--prompt-file FILE` or pipe the prompt on stdin instead of quoting it.
- A child runs the same agent CLI as you. `--agent claude` or `--agent pi` picks another; `--model` picks a model by that CLI's own name for it.
- `--cwd DIR` sets where the child works; the default is your current directory.

## Write a brief that stands alone

The child sees nothing of this conversation and cannot ask questions. State the goal, the paths to start from, what is already ruled out, what is out of scope, and the exact shape of the answer you want. Only its final message comes back.

## Read-only by default

A child can read and search files, and nothing else: no edits, no shell, no MCP servers. When it needs a diff or command output, write that to a file first and name the file in the brief.

`--write` lifts the restriction, for a child that must edit files or run commands. A writing Claude Code child runs in its `auto` permission mode. **A writing Pi child is unrestricted**, because Pi has no permission prompts. Give `--write` only when the job needs it and the user has asked for that kind of change.

## Check the answer

A child's answer is a claim, not a fact. Verify what you are about to rely on, and tell the user what came from a child you did not check.

## Output

This skill writes no `.workspaces/` document — the children's answers are the output, and you relay what matters from them. Prompts, answers, and logs are kept outside the repo, in `$XDG_STATE_HOME/tmux-subagents/` (`~/.local/state/tmux-subagents/` when unset).
