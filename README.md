# agents

A single, portable, version-controlled home for my agent setup — **skills**,
**prompts**, **subagents**, and **MCP servers** — that installs into any agent
platform (Claude Code, Codex, Pi, …). Clone it on a new machine, run one
command, and every agent I use has the same capabilities.

## Idea

Artifacts are stored **once** in a platform-neutral form. A small adapter file
per platform (`platforms/<name>.conf`) says *where* each artifact goes for that
platform. `bin/sync` reads those adapters and symlinks (or copies) the canonical
files into each platform's config directory.

```
canonical artifacts          adapters                installed into
──────────────────          ─────────               ──────────────
skills/   ┐                 platforms/claude-code   ~/.claude/{skills,commands,agents}
prompts/  ├─► bin/sync ───► platforms/codex     ──► ~/.codex/prompts
agents/   ┤                 platforms/pi            ~/.pi/…
mcp/      ┘                 (mcp = reference only)
```

One source of truth. Edit a skill once; every platform sees the change
(symlinks) or gets it on the next `bin/sync` (copies).

## Layout

```
.
├── skills/          # Model-invoked capabilities (SKILL.md per folder)
├── prompts/         # User-invoked slash commands (one .md each)
├── agents/          # Subagent definitions (one .md each)
├── mcp/             # MCP server config fragments (reference only)
├── platforms/       # One .conf adapter per agent platform
│   ├── claude-code.conf
│   ├── codex.conf
│   └── pi.conf
├── bin/sync         # Install/refresh artifacts into each platform
├── bin/check        # Lint artifacts (frontmatter, references, collisions)
└── AGENTS.md        # Conventions for anyone (human or agent) editing this repo
```

Each artifact directory has its own `README.md` describing the format.

## Quickstart

```bash
git clone <this-repo> ~/agent
cd ~/agent

bin/sync --list      # show platforms and which are detected on this machine
bin/sync --dry-run   # preview what would be linked, change nothing
bin/sync             # link artifacts into every detected platform
```

By default `sync` only touches platforms it detects (e.g. `~/.claude` exists).
Use `--all` to force every platform, or name one: `bin/sync claude-code`.

## Common tasks

| Goal | Do this |
|------|---------|
| Add a skill | Copy `skills/example-skill/` → `skills/<name>/`, edit `SKILL.md`, run `bin/sync` |
| Add a prompt | Add `prompts/<name>.md`, run `bin/sync` |
| Add a subagent | Add `agents/<name>.md`, run `bin/sync` |
| Support a new platform | Add `platforms/<name>.conf` (copy an existing one), run `bin/sync <name>` |
| Validate before installing | `bin/check` — lints frontmatter, references, name collisions |
| Rename/delete an artifact | Rename it here, then `bin/sync --prune` to drop the dangling link |
| Copy instead of link | `bin/sync --copy` (good for machines without symlinks) |
| Remove what was installed | `bin/sync --unlink` (only removes links pointing back here) |

## Sync options

```
bin/sync [--copy] [--unlink] [--prune] [--all] [--dry-run] [--force] [--list] [platform]
```

- `--copy` — copy files instead of symlinking (default is symlink); stale copies
  are detected and warned about, refresh with `--force`
- `--unlink` — remove links this repo created (safe: skips anything not ours)
- `--prune` — also remove dangling links from renamed/deleted artifacts
- `--all` — sync every platform, not just detected ones
- `--dry-run` — print planned actions, change nothing
- `--force` — overwrite existing files/links at the target
- `--list` — list platforms and detection status

`README.md` and `example-*` files are docs/templates — never installed.

## Portability notes

- Canonical artifacts are plain Markdown/JSON — no platform lock-in. `SKILL.md`
  is an open standard (agentskills.io) supported by Claude Code, Codex, and
   30+ other tools.
- Not every artifact maps to every platform natively (e.g. Codex has no
  subagents — role files install as reference and the orchestrator prompts fall
  back to adopting roles sequentially). Adapters map what fits and document the rest.
- `bin/sync` and `bin/check` are dependency-free POSIX-ish Bash — no
  `jq`/`python` required. Paths with spaces are not supported in `.conf` mappings.
