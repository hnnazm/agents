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

- Pi: all fragments → `$XDG_CONFIG_HOME/pi/agent/mcp.json`
- Claude Code: selected JSON fragments → `~/.mcp.json`
- Codex: selected fragments converted to TOML → `$XDG_CONFIG_HOME/codex/config.toml`

Run `scripts/sync --dry-run` to preview, then `scripts/sync` to regenerate installed MCP configs.
