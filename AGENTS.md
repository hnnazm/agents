# Repo conventions

This repo is the portable, centralized store for my agent setup. It is consumed
by multiple agent platforms (Claude Code, Codex, Pi, …), so keep everything
**platform-neutral**.

## Rules

- **Canonical source lives here.** `~/.claude`, `~/.codex`, etc. hold symlinks
  back into this repo. Edit artifacts here, never in the installed location.
- **Artifact kinds (flat, top-level):**
  - `skills/<name>/SKILL.md` — model-invoked capabilities.
  - `prompts/<name>.md` — user-invoked slash commands.
  - `agents/<name>.md` — subagent definitions.
  - `mcp/<name>.json` — MCP server config fragments (reference, not synced).
- **Adding a platform = adding a `platforms/<name>.conf`.** Never hardcode a
  platform path in `bin/sync`; the script is generic and driven by the adapters.
- **No secrets in git.** MCP tokens / API keys go in untracked `*.local` files
  or the environment. See `.gitignore`.
- **`README.md` and `example-*` files inside `skills/`, `prompts/`, `agents/`,
  `mcp/` are docs/templates only** — `bin/sync` skips them, so they are never
  installed into a platform.
- After changing artifacts or adapters, run `bin/check` (frontmatter/reference
  linter), then `bin/sync --dry-run` to sanity-check, then `bin/sync`. Use
  `bin/sync --prune` after renaming or deleting an artifact to clear dangling
  links.

`CLAUDE.md` is a symlink to this file so Claude Code and any AGENTS.md-aware
agent read the same conventions.

## Agent team (software house)

A role-based team that takes a problem from framing to shipped code. Roles are
subagents in `agents/`; shared craft/methodology lives in `skills/`. Two entry points:

- **`/build <problem>`** (`prompts/build.md`) — greenfield: full discovery →
  delivery through the whole roster below.
- **`/cycle <feature|bug>`** (`prompts/cycle.md`) — day-to-day cycle for an
  already-scoped item:
  - *Feature:* developer → code-reviewer (senior review) `▲` → qa-tester `▲` →
    product-manager (verifies acceptance) `▲` → devops-engineer (ship).
  - *Bug:* **triager** → `triage.md`, then a **human verifies**, then the same
    developer → review → QA → product-verify → ship flow.
  - security-reviewer joins the review gate when the change touches auth / data /
    untrusted input.
- **`/review-mr <MR|PR|branch|diff> [--deep]`** (`prompts/review-mr.md`) —
  standalone senior code review: one role, findings + verdict inline, no
  `.team/` artifacts. `--deep` runs the **deep-review** skill (independent
  finder angles → adversarial verify → gap sweep; ~10× cost, wider tail) —
  a portable equivalent of platform-native deep review commands, degrading to
  sequential passes on platforms without subagents.
- **`/triage-bug <report>`** (`prompts/triage-bug.md`) — standalone triage:
  diagnosis + recommendation inline, then a human decision; on "fix now" it
  escalates into the `/cycle` bug path.

**Roster & handoff order** — each role reads its upstream artifact and writes its
own. `◦` = conditional (skip if N/A); `▲` = adversarial gate (loops back to developer):

| # | Role | Reads | Writes |
|---|------|-------|--------|
| 1 | business-analyst | the problem | `brief.md` |
| 2 | product-manager | `brief.md` | `prd.md` |
| 3 | ux-designer `◦` | `prd.md` | `ux-spec.md` |
| 4 | tech-lead | `prd.md`, `ux-spec.md` | `design.md`, `tasks.md` |
| 5 | developer | `design.md` | code, `tasks.md` |
| 6 | qa-tester `▲` | `prd.md`, `design.md`, code | `test-plan.md` |
| 7 | security-reviewer `▲` | `design.md`, deps, the diff | `security-review.md` |
| 8 | code-reviewer `▲` | `design.md`, the diff | `review.md` |
| 9 | devops-engineer `◦` | `design.md`, code | `deployment.md`, CI/IaC |
| 10 | technical-writer `◦` | `prd.md`, `design.md`, code | docs, `docs.md` |
| — | triager (bug path) | a bug report | `triage.md` |

**Coordination:** roles never message each other. They share state through
`.team/<initiative>/*.md` in the *target* project (not this repo). The main agent
is the delivery lead / orchestrator. qa-tester, security-reviewer, and code-reviewer
are adversarial gates that loop back to developer on FAIL.

**Consistency mechanics** (what makes results repeatable at any model tier):
- **Templates:** every `.team/` artifact starts from its skeleton in
  `skills/team-artifacts/templates/` — same shape every initiative. Sections are
  never dropped (`N/A` + reason instead).
- **Preloaded craft:** each role's frontmatter `skills:` preloads
  `team-artifacts` plus its method skill (`write-prd`, `design-doc`, `tdd-loop`,
  `test-plan`, `threat-model`, `review-checklist`, `triage`).
- **Verdict grammar:** every gate artifact ends with exactly
  `VERDICT: PASS` or `VERDICT: FAIL — <reason>` (triage:
  `RECOMMENDATION: FIX-NOW|SCHEDULE|WONT-FIX|NEEDS-INFO`). Orchestrators read
  that line, not the subagent's prose; missing/malformed = FAIL.
- **Resumable state:** the orchestrator maintains `.team/<initiative>/state.md`
  (stages, gate rounds, human decisions) and resumes from it after any
  interruption.

**Human-in-the-loop:** there is no frontmatter flag for it, and subagents can't
prompt the human. Sign-off gates live in the orchestrator prompts, which pause via
`AskUserQuestion` — scope/design/go-live in `/build`, and bug-verification (after
triage) plus go/no-go in `/cycle`.

**Portability:** roles/skills/prompts are portable markdown. On platforms with
subagents they run as isolated (optionally parallel) agents; elsewhere the main
agent adopts each role sequentially — identical artifacts and handoffs, minus the
parallelism. Keep role prompts about *method*, not a specific domain, so the team
stays domain-agnostic (the business-analyst researches the domain first).
