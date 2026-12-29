# platforms/

One `.conf` adapter per agent platform. This is what makes the repo platform-agnostic: `scripts/sync` is generic and learns every target from these files. Adding support for a new agent = adding a `.conf` here, no code changes.

## Format

Plain text. Blank lines and `#` comments are ignored. Two kinds of lines:

```
# detect: <path>          # if this path exists, the platform is "detected"

<source>  <target>  [link|copy|mcp-json|mcp-toml]  [mcp-fragments/options...]
```

- `<source>` — a directory in this repo (e.g. `skills`, `prompts`, `mcp`) or an exact file.
- `<target>` — for a directory source with `link`/`copy`, where its entries are installed; for a file source or MCP generator mode, the exact target file. A leading `~` expands to your home directory; `$XDG_CONFIG_HOME` expands to that variable or `~/.config` when unset.
- mode (optional) — `link` (default), `copy`, `mcp-json`, or `mcp-toml`. The global `--copy` flag overrides only normal link/copy mappings.

For directory sources with `link`/`copy`, `scripts/sync` installs each **entry inside** `<source>` (each skill folder, each prompt file) into `<target>`, skipping `README.md` and hidden files. So a platform's own native files in that directory are left untouched. For file sources, `scripts/sync` installs that one file to the exact target path.

For `mcp-json` and `mcp-toml`, `<source>` is the `mcp/` fragment directory and `<target>` is the generated platform config. Pass `all` to include every `mcp/*.json` fragment, or list fragment names without `.json`; pass `drop=field1,field2` to omit fields from generated JSON, e.g. `mcp ~/.mcp.json mcp-json sonarqube drop=enabled`.

`# detect:` drives auto-selection: with no arguments, `scripts/sync` only syncs platforms whose detect path exists on this machine. `--all` overrides.

Platform settings files use the same file-source form, for example `settings/pi/settings.json ~/.pi/agent/settings.json link`.

## Included adapters

- `claude-code.conf` — skills and prompts into `~/.claude`, settings, keybindings, and global instructions as `~/.claude/CLAUDE.md`, plus generated `~/.mcp.json`.
- `codex.conf` — skills, prompts, and global instructions as `AGENTS.md` into `~/.config/codex`, plus generated `config.toml`.
- `pi.conf` — skills, prompts, settings, keybindings, models, the `subagent` extension, global instructions as `AGENTS.md`, and generated MCP config into `~/.pi/agent`.

## Add a platform

```bash
cp platforms/codex.conf platforms/my-agent.conf
$EDITOR platforms/my-agent.conf     # set detect path + mappings
scripts/sync my-agent
```

Keep machine-specific tweaks in `platforms/<name>.local.conf` (gitignored).
