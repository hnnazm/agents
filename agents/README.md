# agents/

Subagent definitions the main agent can spawn. One Markdown file per agent.

## Format

Frontmatter, then the agent's instructions:

- `name` — agent identifier (match the filename).
- `description` — when the main agent should delegate to this one.
- `tools` (optional) — comma-separated tool allowlist.
- `skills` (optional) — comma-separated skills preloaded into the subagent at
  start (e.g. `team-artifacts, tdd-loop`). Preloading beats hoping the subagent
  discovers the skill — declare every skill a role's instructions mention.
- `model` (optional) — pin a model for this role (Claude Code only; others
  ignore it). The judgment-heavy roles carry a commented `# model:` hint you can
  enable to force a stronger model when running a low-tier session.

Installed to `~/.claude/agents/` for Claude Code. On platforms without native
subagents the files install as *reference* (e.g. `~/.codex/agents/`) so the
`/build` and `/cycle` orchestrators can adopt each role sequentially.
See `example-agent.md`. Run `bin/check` after editing.

## Add an agent

```bash
cp agents/example-agent.md agents/my-agent.md
$EDITOR agents/my-agent.md
bin/sync
```
