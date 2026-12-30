---
name: git-workflow
description: Use when cloning or setting up a repo locally, starting or finishing work on a branch, committing, merging, or releasing — "clone this repo", "set up the repo", "new worktree", "start work on <branch>", "what should this branch be called", "remove the worktree", "commit this", "write a commit message", "is this commit okay", "merge this PR", "cut a release", "hotfix", "cherry-pick this fix". The repo's own practice comes first; where it has none, a bare clone into `.bare/` with one worktree per branch, trunk-based branches named after their ticket, atomic commits that revert and bisect cleanly, and squash-merged PRs. Not for PR descriptions, CI, hosting, or repository settings.
metadata:
  version: "0.2.0"
---

# Git workflow

One repository layout and one discipline for branches, commits, and merges, shared by the user and every agent: any repo looks the same whoever set it up, any branch is a directory away, and any commit can be reverted or bisected on its own.

## Whose rules apply

The branch, commit, merge, and release rules here are defaults. Settle each topic from the first source that answers it:

1. **The repo's written rules** — contributing guide, `AGENTS.md` or `CLAUDE.md`, commitlint and hook config, commit and PR templates.
2. **The repo's consistent history** — what its last 20 or so merged changes do. A mixed history is not a practice.
3. **The defaults below.**

Topics are settled separately: a repo that fixes its branch names but not its merge method keeps its names and gets the default merge method. Where the practice is missing or mixed, use the default without stopping to ask, and name it in your report. When the user asks for something the repo's practice rules out, say so before doing it.

```bash
git log --first-parent -20 --format='%h [%p] %s' origin/<branch>   # two parents: merge commit; one parent and a trailing (#55): squash
git for-each-ref --sort=-committerdate --count=20 --format='%(refname:short)' refs/remotes/origin/
gh pr list --state merged --limit 20 --json headRefName,baseRefName,title   # GitHub; merged branches are often deleted, so refs alone miss them
```

Two things repo practice does not change:

- **The safeguards.** Pushing branches or tags, merging, force-pushing, rewriting pushed history, deleting remote branches, and discarding work need the user's go-ahead, and hooks and required checks are never bypassed, even where the repo does these things routinely.
- **The layout.** It exists only on this machine.

## Layout

```
<repo>/
├── .bare/         # the bare clone: every object and ref, no working files
├── .git           # a file containing "gitdir: ./.bare", so git commands work from the root
├── main/          # worktree for the default branch
└── 103-add-oauth/ # worktree for feature/103-add-oauth
```

All work happens inside a worktree. The root holds only `.bare/`, `.git`, and worktree folders, so `git status` at the root fails with *must be run in a work tree* — that is expected, not broken.

**Detect the layout** before applying the worktree rules: `git rev-parse --path-format=absolute --git-common-dir` ends in `/.bare`, and the root is that path's parent. In a repo cloned the ordinary way, the other rules still apply, but never restructure it into this layout unless asked.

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

## Branches

### Which model

The **integration branch** is the one finished tickets land on.

| Model | Integration branch | Recognize it by |
|---|---|---|
| Trunk-based (default) | the default branch, usually `main` | no other long-lived branch receives work |
| Git Flow | `develop` | recent PRs land on `develop`; `main` receives only releases and hotfixes |

- `main` and `develop` stand for the repo's own names for those branches, such as `master` or `dev`, in every rule and command here.
- Judge by where recent PRs land, not by which branches exist: a `develop` left behind by a migration is not Git Flow.
- A new project is trunk-based. Never introduce Git Flow, and never move a repo from one model to another unless asked.
- A repo that fits neither keeps doing what it does.

### Name and base

`<type>/<ticket>-<slug>`, such as `feature/103-add-oauth`. The ticket is the tracker's own key (`103`, `PROJ-103`) and comes straight after the slash, where tooling can read it. With no ticket, leave it out (`feature/add-oauth`); never make one up.

| Branch | For | Base, trunk-based | Base, Git Flow |
|---|---|---|---|
| `feature/…` | new behavior | `main` | `develop` |
| `bugfix/…` | a defect, on the normal schedule | `main` | `develop` |
| `chore/…` | upkeep with no behavior change | `main` | `develop` |
| `hotfix/…` | a defect in production that can't wait | `main` | `main` |
| `release/<x.y>` | stabilizing a release | `main`, only for a freeze | `develop` |

One ticket per branch. A second ticket found on the way gets its own.

## Add a worktree

**Name the folder** after the branch: drop everything up to and including the first `/`, then replace any remaining `/` with `-`. A branch with no `/` keeps its name.

| Branch | Folder |
|---|---|
| `feature/103-add-oauth` | `103-add-oauth` |
| `bugfix/login-500` | `login-500` |
| `feature/team/login` | `team-login` |
| `release/1.5` | `1.5` |
| `main` | `main` |

- A folder name the user gives explicitly wins over the rule.
- The folder is always a direct child of `<repo>/` — never `feature/login/`, never nested inside another worktree.
- **Check the folder before running `git worktree add`.** If `<repo>/<folder>` already exists (`feature/login` and `bugfix/login` both map to `login`), stop and ask for a name; never reuse or overwrite it. Don't rely on git's error instead: a failed add still leaves the new local branch behind.
- A branch can be checked out in only one worktree. If it already has one (`git worktree list`), work there.

Run from the root — a relative path resolves against the current directory, so running from inside a worktree nests the new one inside it. From anywhere in the repo, `root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"` finds it; then use `git -C "$root" …`. Fetch first so the start point is current:

```bash
git fetch origin

# existing branch, local or on the remote — git creates the tracking branch itself
git worktree add <folder> <branch>

# new branch, from the base its type calls for unless the user names another
git worktree add --no-track -b <branch> <folder> origin/<base>
git -C <folder> push -u origin HEAD          # on first push, only when pushing is asked for
```

`--no-track` keeps a new branch from tracking its base; it gets its own upstream on first push.

A new worktree holds tracked files only. Copy any untracked local config it needs (`.env` and the like) from a sibling worktree and install dependencies before building or testing in it.

## Update a branch

When its base has moved on, rebase the branch onto it. From the branch's worktree, with nothing uncommitted:

```bash
git fetch origin
git rebase origin/<base>
git push --force-with-lease --force-if-includes   # only if the branch was already pushed, and only with the user's go-ahead
```

- **Both push flags are needed.** The fetch refreshes what `--force-with-lease` compares against, so alone it overwrites commits a colleague pushed in the meantime; `--force-if-includes` rejects the push instead.
- If someone else has commits on the branch, ask before rebasing it.
- If the right side of a conflict isn't clear, `git rebase --abort` and ask.
- Rerun the relevant tests afterwards: a rebase without conflicts can still break the code.
- Never rebase `main`, `develop`, or `release/*`. In Git Flow, don't rebase a hotfix once it has merged into `main` either: its remaining merges need the same commits.
- The default-branch worktree is only ever fast-forwarded: `git pull --ff-only`.

## Remove a worktree

After the branch is merged, or when the user says it is abandoned:

```bash
git -C <folder> status --short --ignored     # look before removing
git worktree remove <folder>
git branch -d <branch>
```

- **Ignored files are deleted without warning.** `git worktree remove` doesn't count them, so `.env` and `.workspaces/` go with the folder. If the status shows any (`!!`) that can't be regenerated, ask before removing.
- Otherwise both commands refuse when something would be lost — `remove` on modified or untracked files, `-d` on an unmerged branch. Treat a refusal as a question for the user, not an obstacle: `--force` and `-D` only with their go-ahead. A squash- or rebase-merged branch always fails `-d`; confirm it landed (the PR shows as merged, or its commit is on the integration branch), then ask.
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

Where the repo has no convention of its own:

```
<subject: what this commit does, imperative>

- <a point the subject can't carry>
- <another, one short line each>
```

- **Subject** — imperative mood (`add`, not `added` or `adds`), naming the change rather than the activity. ≤ 50 characters where possible, 72 at most, no trailing period. No type prefix or ticket ID unless the repo uses them; the ticket goes in the PR title, which becomes the squashed commit's subject. Casing follows the repo's history.
- **Body** — optional; write one only for what the subject can't carry, usually the *why*, a non-obvious consequence, or what was deliberately left out. A blank line follows the subject. One point is a single plain sentence; two or more are a `- ` list, one point per bullet, one short line each — a bullet that needs a second line is two points or too long. Say why, not how (the diff shows how); never restate the subject or list the files touched.
- **Trailers** — only those the repo requires (`Signed-off-by:` for a DCO, an issue reference), last, after a blank line. Never add one that credits a model, agent, or tool, unless the repo's contributing guide requires disclosing AI assistance.
- **Pass it intact** — `git commit -F -` with a heredoc, or one `-m` per paragraph, so the subject/body split and the bullets survive. A subject that starts with `#` (`#103 Add OAuth login`) is dropped as a comment whenever git opens an editor or continues a conflicted cherry-pick or rebase; run those commands, including the one that starts the cherry-pick or rebase, as `git -c core.commentChar=';' …`.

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

## Merge

Merge only when asked, through a PR, with its required checks passing. Never bypass a check or a branch rule (`gh pr merge --admin`).

| Merging | Trunk-based | Git Flow |
|---|---|---|
| `feature/*`, `bugfix/*`, `chore/*` → integration branch | squash | squash |
| `hotfix/*` → `main` | squash | merge commit, tag, then merge commits into `develop` and any open `release/*` |
| a fix → `release/<x.y>` | `git cherry-pick -x` once it has merged into `main` | squash |
| `release/<x.y>` → `main` | never | merge commit, tag, then merge commit into `develop` |

- **A squashed PR is one commit, so the PR has to be atomic too:** one ticket, revertible on its own, passing its tests.
- **Its subject is the PR title:** the ticket, then the change, as in `#103 Add OAuth login`; the host appends the PR number. With no ticket, the change alone. GitHub can take the subject from the commit instead when the PR has only one, so check it or pass `gh pr merge --squash --subject`.
- **Never squash a release or hotfix in Git Flow.** `main` and `develop` stop sharing those commits and drift apart.
- **A GitHub merge queue uses one merge method for everything in it.** If the queue on `develop` squashes, stop and ask before merging a release or hotfix back through it.

Before cutting a release, making a hotfix, cherry-picking, or bisecting from a release tag, read `references/releases.md`.

## Output

This skill writes no `.workspaces/` document — the clone layout, the branches, and the commits are the artifact. After setup or a worktree change, report the paths, branches, and upstreams involved; after committing, list the commits as `<hash> <subject>`; after a merge or release, report the method, the target branch, and any tag. Name each rule that came from these defaults rather than from the repo.
