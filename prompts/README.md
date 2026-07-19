# prompts/

User-invoked slash commands. Each `.md` becomes a command named after its file:
`prompts/review.md` → `/review`.

## Format

One Markdown file per command. Optional YAML frontmatter, then the prompt body.

```markdown
---
description: One line shown in the slash-command menu.
---

Instructions the agent runs when the command is invoked.
Use $ARGUMENTS to inject whatever the user typed after the command.
```

- `description` (optional) — shown in the command menu.
- `disable-model-invocation` (optional, default `false`) — set `true` so the model
  never auto-triggers it; the command runs only when *you* type it. Fits expensive
  or high-impact entry points (e.g. `/build`, which fans out the whole team).
- `user-invocable` (optional, default `true`) — set `false` to hide it from the
  `/` menu.
- `$ARGUMENTS` — replaced with the text after the command. (Claude Code also
  supports `$1`, `$2`, … for positional args.)

(`disable-model-invocation` / `user-invocable` are Claude Code fields; other
platforms ignore unknown frontmatter.)

## Add a prompt

```bash
cp prompts/example-prompt.md prompts/my-command.md
$EDITOR prompts/my-command.md
bin/sync
```

## Portability

Markdown prompts are the common denominator across platforms:

- Claude Code reads them from `~/.claude/commands/`.
- Codex reads them from `~/.codex/prompts/`.

`bin/sync` links this directory into each. Advanced, platform-specific
frontmatter may be ignored by platforms that don't understand it — keep the
body useful as plain instructions.
