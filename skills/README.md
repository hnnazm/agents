# skills/

Model-invoked capabilities. The agent decides on its own to use a skill based
on its `description`, so descriptions should read like trigger conditions.

## Format

One folder per skill; a `SKILL.md` with YAML frontmatter is required.

```
skills/
└── my-skill/
    ├── SKILL.md          # required — frontmatter + guidance
    ├── references/       # optional — supporting docs the skill can read
    └── scripts/          # optional — helper scripts the skill can run
```

`SKILL.md` frontmatter:

- `name` (required) — the skill identifier (match the folder name).
- `description` (required) — *when* to use it. Include concrete trigger phrases
  and keywords; this is what the agent matches against.
- `version` (optional) — semantic version.
- `user-invocable` (optional, default `true`) — set `false` to hide a skill from
  the `/` menu. Use for model-facing craft skills that roles auto-invoke and you
  wouldn't type by hand (e.g. `write-prd`, `design-doc`, `tdd-loop`).
- `disable-model-invocation` (optional, default `false`) — set `true` to stop the
  model from auto-invoking; the skill then runs only when invoked explicitly.

(`user-invocable` / `disable-model-invocation` are Claude Code fields; other
platforms ignore unknown frontmatter.)

## Add a skill

```bash
cp -R skills/example-skill skills/my-skill
$EDITOR skills/my-skill/SKILL.md   # set name + description, write the guidance
bin/sync
```

## Portability

`SKILL.md` is the Claude Code / Agent Skills format and is the most widely
supported. Platforms without native skill support (e.g. Codex) can ignore this
directory or surface skills another way — see each `platforms/*.conf`.
