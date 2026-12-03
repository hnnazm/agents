# instructions/

Global instructions every platform loads into every session, in every repository — the user-level counterpart of a repo's own `AGENTS.md`. There is one canonical file, `AGENTS.md`, and each adapter links it to its platform's user-level instructions file with one line:

| Platform | Target |
|---|---|
| Claude Code | `~/.claude/CLAUDE.md` |
| Codex | `$XDG_CONFIG_HOME/codex/AGENTS.md` |
| Pi | `~/.pi/agent/AGENTS.md` |

Keep it short and universal. It costs context in every session, so a rule that matters only for one kind of task belongs in a skill, and a rule about one repository belongs in that repository.

Where a platform also enforces a rule in its own config, set it there too, in `settings/<platform>/`. The instruction reaches every platform and every artifact; the setting removes a default the platform would otherwise tell the model to add. Claude Code's `attribution` setting, for example, stops its built-in commit trailer and PR footer at the source.
