---
name: tmux-subagents
description: Use before delegating any work to a subagent — "use a subagent", "spawn agents", "fan out", "run these in parallel", "get an independent review", or whenever a task splits into independent pieces or a side investigation would flood the context. Runs each subagent as a headless agent CLI (Claude Code, Codex, opencode, Pi) in its own tmux window, and works the same on platforms with and without built-in subagents. Not for work you can finish in a few tool calls yourself.
compatibility: Requires tmux, Bash 3.2 or later, and at least one supported agent CLI that is logged in.
metadata:
  version: "0.1.0"
---

# Subagents in tmux

Each subagent is a separate agent process in its own tmux window. It starts with an empty context, does one job, and hands back one final answer. The user can see every running child in tmux.

If you have a tool named `subagent`, call it instead of the script: it runs the same launcher, waits, and returns the answer. The advice below on briefs, permissions, and parallel work applies to it too.

Otherwise, `scripts/subagent` in this skill's directory does the work. Call it by absolute path; below it is written `subagent`.

## Delegate

```bash
id="$(subagent spawn --name auth-scan -- 'Find every place that reads the session cookie. Report file:line and what each one does.')"
subagent wait "$id"
subagent result "$id"
```

- `spawn` returns as soon as the child has started and prints its id, which every other command needs. Don't put it in the background with `&`; `$!` is not the id.
- For a long brief, or one with quotes and code in it, pass `--prompt-file FILE` or pipe the prompt on stdin instead of quoting it.
- A child runs the same agent CLI as you. `--agent claude`, `codex`, `opencode`, or `pi` picks another; `--model` picks a model by that CLI's own name for it.
- `--cwd DIR` sets where the child works; the default is your current directory.

## Run several at once

```bash
a="$(subagent spawn --name api -- '…')"
b="$(subagent spawn --name ui -- '…')"
subagent wait --timeout 300 "$a" "$b"
```

`wait` prints one `ID STATE EXIT-CODE` line per child and exits 0 when all succeeded, 1 when any did not, and 124 when some still run. Keep its `--timeout` below your own shell tool's limit and call it again on 124; the children carry on meanwhile.

- Delegate only pieces that don't depend on each other's answers. Do the dependent work yourself, or in a later round.
- Two children must never write to the same working tree. Give each writer its own git worktree through `--cwd`, or run them one after another.
- At most 6 run at once, across all your sessions (`SUBAGENT_MAX` changes it). A refused spawn is not queued: wait for one to finish, then spawn again.
- A child cannot start children of its own.

## When a child fails

| State | Meaning | Do |
|---|---|---|
| `failed` | the CLI exited with an error | read what `result` prints on stderr; an expired login needs the user |
| `timed-out` | it ran past `--timeout` (default 1800 seconds) and was killed | narrow the brief or raise the limit |
| `stopped` | ended with `subagent stop` | nothing |
| `lost` | its window was closed, or tmux itself ended | the user may have closed it on purpose; ask before spawning it again |

If the launcher reports that tmux or the CLI is missing, use the platform's built-in subagents, or do the work yourself.

`subagent list` shows every child on record. After you have used the answers, remove your own with `subagent clean ID...`; `clean --all` also deletes other sessions' finished answers, so leave that to the user.

## Write a brief that stands alone

The child sees nothing of this conversation and cannot ask questions. State the goal, the paths to start from, what is already ruled out, what is out of scope, and the exact shape of the answer you want. Only its final message comes back.

## Read-only by default

A child can read and search files, and nothing else: no edits, no shell, no MCP servers. (A Codex child may also run commands, inside Codex's read-only sandbox.) When it needs a diff or command output, write that to a file first and name the file in the brief.

`--write` lifts the restriction, for a child that must edit files or run commands. A writing Claude Code child runs in its `auto` permission mode, and a writing Codex child in its `workspace-write` sandbox. **A writing Pi or opencode child is unrestricted**: Pi has no permission prompts, and opencode runs with every prompt approved. Give `--write` only when the job needs it and the user has asked for that kind of change.

## Check the answer

A child's answer is a claim, not a fact. Verify what you are about to rely on, and tell the user what came from a child you did not check.

## Output

This skill writes no `.workspaces/` document — the children's answers are the output, and you relay what matters from them. Prompts, answers, and logs are kept outside the repo, in `$XDG_STATE_HOME/tmux-subagents/` (`~/.local/state/tmux-subagents/` when unset).
