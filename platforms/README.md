# platforms/

One `.conf` adapter per agent platform. This is what makes the repo
platform-agnostic: `bin/sync` is generic and learns every target from these
files. Adding support for a new agent = adding a `.conf` here, no code changes.

## Format

Plain text. Blank lines and `#` comments are ignored. Two kinds of lines:

```
# detect: <path>          # if this path exists, the platform is "detected"

<source>  <target-dir>  [link|copy]
```

- `<source>` — a directory in this repo (e.g. `skills`, `prompts`, `agents`).
- `<target-dir>` — where its entries are installed. A leading `~` expands to
  your home directory.
- mode (optional) — `link` (default) or `copy` for that mapping. The global
  `--copy` flag overrides everything to copy.

`bin/sync` installs each **entry inside** `<source>` (each skill folder, each
prompt file) into `<target-dir>`, skipping `README.md` and hidden files. So a
platform's own native files in that directory are left untouched.

`# detect:` drives auto-selection: with no arguments, `bin/sync` only syncs
platforms whose detect path exists on this machine. `--all` overrides.

## Included adapters

- `claude-code.conf` — skills, prompts, and subagents into `~/.claude`.
- `codex.conf` — prompts into `~/.codex/prompts`.
- `pi.conf` — **template**; paths are placeholders, verify before enabling.

## Add a platform

```bash
cp platforms/codex.conf platforms/my-agent.conf
$EDITOR platforms/my-agent.conf     # set detect path + mappings
bin/sync my-agent
```

Keep machine-specific tweaks in `platforms/<name>.local.conf` (gitignored).
