# Repo conventions

This repo is the portable, centralized store for my agent setup. It is consumed by multiple agent platforms (Claude Code, Codex, Pi, …), so keep everything **platform-neutral**.

## Rules

- **Canonical source lives here.** `~/.claude`, `~/.codex`, etc. hold symlinks back into this repo. Edit artifacts here, never in the installed location.
- **Artifact kinds (flat, top-level):**
  - `skills/<name>/SKILL.md` — self-contained capabilities. The unit of this repo.
  - `prompts/<name>.md` — user-invoked slash commands.
  - `mcp/<name>.json` — one MCP server fragment; adapters generate harness-specific global MCP config from these fragments.
  - `instructions/AGENTS.md` — global instructions loaded into every session on every platform, linked by one adapter line each to the platform's user-level instructions file (`~/.claude/CLAUDE.md`, `~/.pi/agent/AGENTS.md`, …). Only rules that hold in every repo and every task belong here.
  - `settings/<platform>/<file>` — a platform's own user-level settings (settings.json, keybindings.json, models.json), linked to the exact target by one adapter line each. Keep them free of org/host details and machine ids (`deviceId`), because the installed file is a symlink and anything the platform writes lands in git. An extension written here for one platform sits beside them (`settings/pi/extensions/subagent.ts`) and stays a thin wrapper over a portable skill.
- **Adding a platform = adding a `platforms/<name>.conf`.** Never hardcode a platform path in `scripts/sync`; the script is generic and driven by the adapters.
- **No secrets in git.** MCP tokens / API keys go in untracked `*.local` files or the environment. See `.gitignore`.
- **`README.md` and `example-*` files inside `skills/`, `prompts/`, `mcp/` are docs/templates only** — `scripts/sync` skips them, so they are never installed into a platform.
- **Markdown is never hard wrapped.** One unbroken line per paragraph, list item, and table row; editors soft-wrap. These files are *prompts*, and a model reading them reproduces their line discipline in what it writes — wrapped sources teach wrapped output, which pastes badly into trackers, chat, and PR descriptions, and forces the reader to rejoin lines by hand. It also keeps diffs to the lines that actually changed instead of a reflowed paragraph. Structural newlines stay: between list items, between table rows, and inside fenced blocks.
- After changing artifacts or adapters, run `scripts/check` (frontmatter/reference linter), then `scripts/sync --dry-run` to sanity-check, then `scripts/sync`. Use `scripts/sync --prune` after renaming or deleting an artifact to clear dangling links.

`CLAUDE.md` is a symlink to this file so Claude Code and any AGENTS.md-aware agent read the same conventions.

## Skills are self-contained

A skill must work when every other skill is absent. Platforms load different subsets, users install different subsets, and a skill that half-works because a sibling is missing is worse than one that never depended on it — so dependencies between skills are not allowed, and the duplication that avoids them is a deliberate trade, not an accident.

- **A skill never reads another skill's files.** No `skills/<other>/templates/…` path, no instruction that only makes sense once another skill has been loaded.
- **Cross-skill mentions stay soft.** Name a sibling only as an optional upgrade ("if a `threat-model` skill is available, run it here"), phrased so the surrounding instruction still stands when it isn't.
- **Each skill carries its own shape.** Output skeletons live in that skill's own `templates/`, longer rationale in its own `references/`, both read at drafting time rather than preloaded. `write-issue` is the exemplar.
- **Duplication is the policy, drift is the risk.** Two skills may state the same rule; keep the shared passage short and *verbatim* so any divergence shows up as a diff rather than hiding as a paraphrase.
- **Every skill declares what it writes** — one artifact, or explicitly none.

## Artifacts land in `.workspaces/<slug>/`

Skills write their artifact to `.workspaces/<slug>/<ARTIFACT>.md` in the **target** repo, never in this one. `<slug>` names the problem (`login-500`, `export-timeout`): it keeps a second investigation from clobbering the first and groups every artifact about one problem in one place. Add `.workspaces/` to the target repo's ignore file.

Filenames are uppercase and named for the *document*, not the skill — so two skills producing the same document write the same file, in sequence, rather than two files a reader has to stitch together.

| Skill | Writes | Notes |
|---|---|---|
| `charrette` | `DECISIONS.md` | the settled design tree, so it outlives the session |
| `write-issue` | `ISSUE.md` | plus the copy-paste block — pasting into a tracker is the deliverable |
| `triage` | `ANALYSIS.md` | repro, severity, recommendation |
| `debug` | `ANALYSIS.md` | appends the root-cause chain and fix to the same file |
| `design-doc` | `DESIGN.md` | |
| `test-plan` | `TEST-PLAN.md` | |
| `threat-model` | `THREAT-MODEL.md` | |
| `review` | `REVIEW.md` | standard pass by default; `--deep` runs finder angles → adversarial verify → gap sweep; each finding carries fix options with pros/cons, and reproduction is offered |
| `tdd-loop` | — | the tests and the code are the artifact |
| `cleanup` | — | cleans agent-authored changes after tests pass and before committing |
| `git-workflow` | — | the clone layout and the commits are the artifact |
| `/implement` | `PLAN.md` | written only after the approval gate; the code and its commits are the real output |
