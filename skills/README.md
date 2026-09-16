# skills/

Self-contained capabilities. The agent decides on its own to use a skill based on its `description`, so descriptions should read like trigger conditions.

Every skill must work when every other skill is absent: it carries its own templates, never reads a sibling's files, and mentions another skill only as an optional upgrade. `bin/check` enforces this — see `AGENTS.md` for the rule and its rationale.

## Format

One folder per skill; a `SKILL.md` with YAML frontmatter is required.

```
skills/
└── my-skill/
    ├── SKILL.md          # required — frontmatter + guidance + ## Output
    ├── templates/        # optional — skeletons for the artifact it writes
    ├── references/       # optional — supporting docs the skill can read
    └── scripts/          # optional — helper scripts the skill can run
```

Every `SKILL.md` ends with an `## Output` section declaring what it writes: a `.workspaces/<slug>/<ARTIFACT>.md` path in the target repo, or an explicit statement that it writes no file. `bin/check` errors if that declaration is missing.

`SKILL.md` frontmatter:

- `name` (required) — the skill identifier (match the folder name).
- `description` (required) — *when* to use it. Include concrete trigger phrases and keywords; this is what the agent matches against.
- `version` (optional) — semantic version.
- `user-invocable` (optional, default `true`) — set `false` to hide a skill from the `/` menu. Rarely wanted here: every skill in this repo is something you might type.
- `disable-model-invocation` (optional, default `false`) — set `true` to stop the model from auto-invoking; the skill then runs only when invoked explicitly.

(`user-invocable` / `disable-model-invocation` are Claude Code fields; other platforms ignore unknown frontmatter.)

## Add a skill

```bash
mkdir -p skills/my-skill
$EDITOR skills/my-skill/SKILL.md   # frontmatter (name + description), the guidance, then ## Output
bin/check                          # declaration present? self-contained? not hard wrapped?
bin/sync
```

Frontmatter is two required keys:

```markdown
---
name: my-skill
description: Use when … — concrete trigger phrases and keywords. Not for … (use …).
---
```

## Portability

`SKILL.md` is the Claude Code / Agent Skills format and is the most widely supported. Platforms without native skill support (e.g. Codex) can ignore this directory or surface skills another way — see each `platforms/*.conf`.
