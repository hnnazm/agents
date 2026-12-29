# mcp/

MCP (Model Context Protocol) server definitions are stored as one JSON fragment per server. `scripts/sync` builds each harness' global config from these fragments.

## Fragment format

Each `mcp/<server>.json` file is the server object that belongs under `mcpServers.<server>`:

```json
{
  "command": "npx",
  "args": ["-y", "some-mcp-server"],
  "env": { "TOKEN": "${TOKEN}" },
  "enabled": false,
  "description": "What this server provides."
}
```

The server name comes from the filename. Keep secrets out of fragments; reference environment variables and put local/default values in `.env` or `.env.example`.

## Generated targets

Platform adapters choose which fragments to include and which output format to generate:

- Pi: all fragments → `~/.pi/agent/mcp.json`, read by Pi's built-in MCP support
- Claude Code: selected JSON fragments → `~/.mcp.json`
- Codex: selected fragments converted to TOML → `$XDG_CONFIG_HOME/codex/config.toml`

Run `scripts/sync --dry-run` to preview, then `scripts/sync` to regenerate installed MCP configs.

## Pi

Pi reads the generated file natively; see the [MCP servers documentation](https://docs.earendil.com/pi/latest/mcp). An extension that registers `/mcp`, such as `pi-mcp-adapter`, replaces the built-in support, so don't declare one in `settings/pi/settings.json`.

- `/mcp` and `pi mcp add` write to `~/.pi/agent/mcp.json`, which `scripts/sync` regenerates. Put a lasting user-level change in the fragment. To turn a server on for one project, use "Enable in this project" in `/mcp`, which writes an override to that project's `.pi/mcp.json`.
- Server tools are reached through codemode by default. Pi's `exposure` and `toolExposure` fields change that, but a fragment is shared by every platform that includes it.
- `pi mcp list` validates the config and connects to every enabled server.
