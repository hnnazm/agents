# mcp/

MCP (Model Context Protocol) server definitions — each `.json` is the fragment
that goes under a platform's `mcpServers` config. One file per server.

Unlike skills/prompts/agents, these are **reference fragments, not symlinked.**
MCP wiring differs per platform (Claude Code reads `~/.claude.json` or a project
`.mcp.json`; Codex reads `~/.codex/config.toml` as TOML), so `bin/sync` does not
install them. Copy the relevant fragment into the platform's config, or wire it
up per project.

**Secrets:** never commit tokens. Reference an environment variable in the JSON
(e.g. `${EXAMPLE_API_KEY}`) and set it in your shell, or keep a machine-local
`*.local` copy (gitignored).

See `example-mcp.json`.
