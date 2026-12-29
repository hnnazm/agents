# agents

A single, portable, version-controlled home for my agent setup — **skills**, **prompts**, **subagents**, and **MCP servers** — that installs into any agent platform (Claude Code, Codex, Pi, …). Clone it on a new machine, run one command, and every agent I use has the same capabilities.

## Idea

Artifacts are stored **once** in a platform-neutral form. A small adapter file per platform (`platforms/<name>.conf`) says *where* each artifact goes for that platform. `scripts/sync` reads those adapters and symlinks (or copies) the canonical files into each platform's config directory.

```
canonical artifacts          adapters                installed into
──────────────────          ─────────               ──────────────
skills/   ┐                 platforms/claude-code   ~/.config/claude/{skills,commands}, ~/.mcp.json
prompts/  ├─► scripts/sync ───► platforms/codex     ──► ~/.config/codex/{skills,prompts}, config.toml
mcp/      ┘                 platforms/pi            ~/.config/pi/agent/{skills,prompts,mcp.json}
```

One source of truth. Edit a skill once; every platform sees the change (symlinks) or gets it on the next `scripts/sync` (copies).

## Layout

```
.
├── skills/          # Self-contained capabilities (SKILL.md per folder)
├── prompts/         # User-invoked slash commands (one .md each)
├── mcp/             # One MCP server fragment per .json; sync generates platform config
├── instructions/    # Global instructions (AGENTS.md) every platform loads in every session
├── platforms/       # One .conf adapter per agent platform
│   ├── claude-code.conf
│   ├── codex.conf
│   └── pi.conf
├── scripts/sync         # Install/refresh artifacts into each platform
├── scripts/check        # Lint artifacts (frontmatter, references, collisions)
├── tests/               # Behavior tests for scripts that skills ship
└── AGENTS.md        # Conventions for anyone (human or agent) editing this repo
```

Each artifact directory has its own `README.md` describing the format.

## Quickstart

```bash
git clone <this-repo> ~/agent
cd ~/agent

scripts/sync --list      # show platforms and which are detected on this machine
scripts/sync --dry-run   # preview what would be linked, change nothing
scripts/sync             # link artifacts into every detected platform
```

By default `sync` only touches platforms it detects (e.g. `~/.claude` exists). Use `--all` to force every platform, or name one: `scripts/sync claude-code`.

## Common tasks

| Goal | Do this |
|------|---------|
| Add a skill | Create `skills/<name>/SKILL.md` with `name` + `description` frontmatter and an `## Output` section, run `scripts/sync` |
| Add a prompt | Add `prompts/<name>.md`, run `scripts/sync` |
| Support a new platform | Add `platforms/<name>.conf` (copy an existing one), run `scripts/sync <name>` |
| Validate before installing | `scripts/check` — lints frontmatter, references, name collisions |
| Test the subagent launcher | `tests/tmux-subagents [name-filter]` — stub agents in private tmux servers; needs tmux, and Node 22.18+ for the Pi extension |
| Rename/delete an artifact | Rename it here, then `scripts/sync --prune` to drop the dangling link |
| Copy instead of link | `scripts/sync --copy` (good for machines without symlinks) |
| Remove what was installed | `scripts/sync --unlink` (only removes links pointing back here) |

## Sync options

```
scripts/sync [--copy] [--unlink] [--prune] [--all] [--dry-run] [--force] [--list] [platform]
```

- `--copy` — copy files instead of symlinking (default is symlink); stale copies are detected and warned about, refresh with `--force`
- `--unlink` — remove links this repo created (safe: skips anything not ours)
- `--prune` — also remove dangling links from renamed/deleted artifacts
- `--all` — sync every platform, not just detected ones
- `--dry-run` — print planned actions, change nothing
- `--force` — overwrite existing files/links at the target
- `--list` — list platforms and detection status

`README.md` and `example-*` files are docs/templates — never installed.

## Agent Skills compliance

Every directory under `skills/` follows the [Agent Skills specification](https://agentskills.io/specification): its `SKILL.md` has standard frontmatter, a compliant name matching its directory, and a non-empty description. `scripts/check` enforces the local constraints, while CI validates every skill with the official `skills-ref` reference validator.

## Portability notes

- Canonical artifacts are plain Markdown/JSON — no platform lock-in. `SKILL.md` is an open standard (agentskills.io) supported by Claude Code, Codex, and 30+ other tools.
- Skills are self-contained: each carries its own templates and never reads a sibling, so an install that ships a subset still works. `scripts/check` enforces this.
- Not every artifact maps to every platform natively. Adapters map what fits and document the rest.
- `scripts/check` is dependency-free POSIX-ish Bash. `scripts/sync` uses POSIX-ish Bash for normal link/copy mappings and requires `python3` only for generated MCP config mappings. Paths with spaces are not supported in `.conf` mappings.
