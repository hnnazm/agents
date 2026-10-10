# skills/

Self-contained capabilities. The agent decides on its own to use a skill based on its `description`, so descriptions should read like trigger conditions.

Every skill must work when every other skill is absent: it carries its own templates, never reads a sibling's files, and mentions another skill only as an optional upgrade. `scripts/check` enforces this — see `AGENTS.md` for the rule and its rationale.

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

Every `SKILL.md` ends with an `## Output` section declaring what it writes: a `.workspaces/<slug>/<ARTIFACT>.md` path in the target repo, or an explicit statement that it writes no file. `scripts/check` errors if that declaration is missing.

`SKILL.md` follows the [Agent Skills specification](https://agentskills.io/specification):

- `name` (required) — 1–64 lowercase letters, numbers, and single internal hyphens; it must match the folder name.
- `description` (required) — 1–1024 characters describing what the skill does and when to use it. Include concrete trigger phrases and keywords; this is what the agent matches against.
- `license`, `compatibility`, `metadata`, and `allowed-tools` (optional) — the only other standard fields. Put versioning and other portable extensions under the string-to-string `metadata` map, for example `metadata: { version: "1.0.0" }`.

Do not add platform-specific frontmatter keys to canonical skills: strict Agent Skills validators reject unknown keys. `scripts/check` enforces the standard fields and limits.

## Add a skill

```bash
mkdir -p skills/my-skill
$EDITOR skills/my-skill/SKILL.md   # frontmatter (name + description), the guidance, then ## Output
scripts/check                          # declaration present? self-contained? not hard wrapped?
scripts/sync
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
