---
name: git-workflow
description: Use when cloning or setting up a repo locally, starting or finishing work on a branch, or committing — "clone this repo", "set up the repo", "new worktree", "start work on <branch>", "check out <branch>", "remove the worktree", "commit this", "write a commit message", "is this commit okay". Bare clone into `.bare/`, one worktree per branch named after the branch minus its prefix, and atomic commits that revert and bisect cleanly with a concise subject and a bulleted body. Not for branch naming, merge strategy, or PR descriptions.
metadata:
  version: "0.1.0"
---

# Git workflow

One repository layout and one commit discipline, shared by the user and every agent: any repo looks the same whoever set it up, any branch is a directory away, and any commit can be reverted or bisected on its own.

## Layout

```
<repo>/
├── .bare/        # the bare clone: every object and ref, no working files
├── .git          # a file containing "gitdir: ./.bare", so git commands work from the root
├── main/         # worktree for the default branch
└── login/        # worktree for feature/login
```

All work happens inside a worktree. The root holds only `.bare/`, `.git`, and worktree folders, so `git status` at the root fails with *must be run in a work tree* — that is expected, not broken.

**Detect the layout** before applying the worktree rules: `git rev-parse --path-format=absolute --git-common-dir` ends in `/.bare`, and the root is that path's parent. In a repo cloned the ordinary way, the commit rules still apply, but never restructure it into this layout unless asked.

## Set up a fresh clone

`<repo>` is the last segment of the remote URL without `.git` — `git@github.com:org/backend.git` → `backend`. If a folder by that name already exists where the clone would go, stop and ask; never clone into or over it.

```bash
mkdir <repo> && cd <repo>
git clone --bare <url> .bare
echo "gitdir: ./.bare" > .git
git config remote.origin.fetch "+refs/heads/*:refs/remotes/origin/*"
git fetch origin
git remote set-head origin --auto
default="$(git symbolic-ref --short refs/remotes/origin/HEAD)"; default="${default#origin/}"
git for-each-ref --format='%(refname:short)' refs/heads/ | grep -vxF "$default" | xargs -r git branch -D
git branch --set-upstream-to="origin/$default" "$default"
git worktree add "$default" "$default"
```

Why the non-obvious steps:

- **The fetch refspec.** A bare clone configures none, so without it `git fetch` creates no `origin/*` refs and nothing can track the remote. Map remote heads to `refs/remotes/origin/*`, never to `refs/heads/*` — that form force-overwrites local branches on every fetch.
- **Deleting the cloned branches.** A bare clone copies every remote branch as a local branch with no upstream. Left in place they shadow `origin/<branch>`, so a later worktree would check out a stale, untracked copy. On a fresh clone they hold nothing of yours; deleting them lets each worktree create its branch from the remote with tracking.
- **The default branch** keeps its local branch, gains an upstream, and gets the first worktree.

## Add a worktree

**Name the folder** after the branch: drop everything up to and including the first `/`, then replace any remaining `/` with `-`. A branch with no `/` keeps its name.

| Branch | Folder |
|---|---|
| `feature/login` | `login` |
| `bug/login-500` | `login-500` |
| `feature/team/login` | `team-login` |
| `main` | `main` |

- A folder name the user gives explicitly wins over the rule.
- The folder is always a direct child of `<repo>/` — never `feature/login/`, never nested inside another worktree.
- **Check the folder before running `git worktree add`.** If `<repo>/<folder>` already exists (`feature/login` and `bug/login` both map to `login`), stop and ask for a name; never reuse or overwrite it. Don't rely on git's error instead: a failed add still leaves the new local branch behind.
- A branch can be checked out in only one worktree. If it already has one (`git worktree list`), work there.

Run from the root — a relative path resolves against the current directory, so running from inside a worktree nests the new one inside it. From anywhere in the repo, `root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"` finds it; then use `git -C "$root" …`. Fetch first so the start point is current:

```bash
git fetch origin

# existing branch, local or on the remote — git creates the tracking branch itself
git worktree add <folder> <branch>

# new branch, from the default branch unless the user names another base
git worktree add --no-track -b <branch> <folder> origin/<base>
git -C <folder> push -u origin HEAD          # on first push, only when pushing is asked for
```

`--no-track` keeps a new branch from tracking its base; it gets its own upstream on first push.

A new worktree holds tracked files only. Copy any untracked local config it needs (`.env` and the like) from a sibling worktree and install dependencies before building or testing in it.

## Remove a worktree

After the branch is merged, or when the user says it is abandoned:

```bash
git worktree remove <folder>
git branch -d <branch>
```

- Both commands refuse when something would be lost — `remove` on uncommitted or untracked files, `-d` on an unmerged branch. Treat a refusal as a question for the user, not an obstacle: `--force` and `-D` only with their go-ahead. A squash- or rebase-merged branch always fails `-d`; confirm it landed, then ask.
- Delete the remote branch (`git push origin --delete <branch>`) only when asked.
- If a worktree folder was deleted by hand, `git worktree prune` clears its stale record.
- Never remove the default-branch worktree.

## Commit

### Whether

This skill governs *how* to commit, not *whether*. Commit only when the user asks or the invoking workflow already authorizes it. Pushing, force-pushing, and deleting remote branches are outward-facing — do them only when asked.

### Atomic: every commit reverts and bisects on its own

- Every commit must leave the repository buildable and its relevant tests passing.
- Keep a test and the production change that makes it pass in the same green commit; never commit an intentionally red state.
- Do not mix unrelated behavior, refactors, formatting, dependency updates, generated artifacts, or documentation. Separate a pure refactor from a behavior change when each can stand alone, but do not force a separation that would create a broken commit.
- Sequence compatibility-sensitive changes safely: introduce compatible foundations before consumers, and remove obsolete paths only after migration. A reverted commit must not depend on changes that appear only later.
- Before every commit, inspect the diff and staged diff, stage only files and hunks belonging to the current slice, run its validation commands, and verify that none of the user's own uncommitted work is included. If changes cannot be isolated safely, stop and explain rather than committing them.
- Stage by path, or by hunk when a file mixes changes; `git add -A` only when the whole working tree is this one change. `git add -p` needs an interactive terminal. Without one, write `git diff -- <path>` to a temporary file outside the worktree, delete the hunks that belong to another change, and stage the rest with `git apply --cached --recount <file>`; the working tree stays as it is.
- WIP and savepoint commits are fine locally, but squash them into atomic commits before the branch is pushed. Rewriting history that is already pushed needs the user's go-ahead.
- Never skip hooks with `--no-verify`. If a hook changes files or fails, re-inspect and revalidate before retrying.

The test for each commit: could `git revert` land it alone, and would a `git bisect` that stops here get a meaningful answer?

### Message

The repo's own convention wins — a CONTRIBUTING guide, a commitlint config, a commit template, or a history that consistently follows one. Otherwise:

```
<subject: what this commit does, imperative>

- <a point the subject can't carry>
- <another, one short line each>
```

- **Subject** — imperative mood (`add`, not `added` or `adds`), naming the change rather than the activity. ≤ 50 characters where possible, 72 at most, no trailing period. No type prefix or ticket ID unless the repo uses them; casing follows the repo's history.
- **Body** — optional; write one only for what the subject can't carry, usually the *why*, a non-obvious consequence, or what was deliberately left out. A blank line follows the subject. One point is a single plain sentence; two or more are a `- ` list, one point per bullet, one short line each — a bullet that needs a second line is two points or too long. Say why, not how (the diff shows how); never restate the subject or list the files touched.
- **Trailers** — only those the repo requires (`Signed-off-by:` for a DCO, an issue reference), last, after a blank line. Never add one that credits a model, agent, or tool, unless the repo's contributing guide requires disclosing AI assistance.
- **Pass it intact** — `git commit -F -` with a heredoc, or one `-m` per paragraph, so the subject/body split and the bullets survive.

Good:

```
rename `work-item` skill to `write-issue`
```

```
pin node to 20.11 in CI

20.12 changed fetch timeouts and broke the upload tests.
```

```
drop expired sessions before refresh

- a refresh racing logout could resurrect the session
- expiry is re-checked after taking the lock, not only before
```

Weak:

| Message | Problem |
|---|---|
| `updates` | says nothing about the change |
| `fix bug` | which bug? name the symptom fixed |
| `WIP` | not an atomic commit; squash before pushing |
| `Refactored auth and fixed login redirect and added tests.` | past tense, trailing period, and three changes — three commits |

## Output

This skill writes no `.workspaces/` document — the clone layout and the commits are the artifact. After setup or a worktree change, report the paths, branches, and upstreams involved; after committing, list the commits as `<hash> <subject>`.
