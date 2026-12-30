# Releases, hotfixes, and bisecting

Defaults for a repo with no release process of its own. If it has a release script, a CI job, or a written process, use that instead.

Tag the commit on the remote, not a local branch: once PRs merge on the host, the local `main` is behind.

```bash
git fetch origin
git tag v1.5.0 origin/main        # or origin/release/1.5
```

Creating a tag is local; pushing one often starts a production deploy. Push tags only when asked, and say which commit the tag points at. Match the repo's existing tags (`git tag --sort=-creatordate | head`): the `v` prefix, the version scheme, annotated or lightweight.

## Trunk-based

| Case | Steps |
|---|---|
| Normal release | Tag `main` once it has passed testing |
| Release with a freeze | Create `release/1.5` from `main` → merge each fix into `main` by PR → cherry-pick it into `release/1.5` → tag `release/1.5` |
| Hotfix, `main` is ready to ship | PR into `main`, squashed → tag `main` |
| Hotfix, `main` is not ready | PR into `main`, squashed → cherry-pick it into the release branch → tag the release branch |

- A fix lands in `main` first, so the next release can't lose it. A release branch is therefore never merged back.
- If production was tagged on `main` and has no release branch, create one from the production tag: `git worktree add --no-track -b release/1.5 1.5 v1.5.0`.
- If another release is frozen while a hotfix ships, cherry-pick the fix into its branch too; otherwise that release is tested, and ships, without it.
- If the bug exists only on the release branch, there is nothing to fix in `main` first. Stop and ask.

### Cherry-pick a fix

From the release branch's worktree, after the fix has merged:

```bash
git pull --ff-only      # fetches main as well
git -c core.commentChar=';' cherry-pick -x <hash on main>

# after resolving a conflict and staging the result
git -c core.commentChar=';' cherry-pick --continue
```

`-x` records the original hash in the message. The comment character keeps a subject that starts with `#`; without it, continuing after a conflict silently leaves the `-x` line as the whole message. Set it on both commands, or git's own list of conflicts ends up in the commit.

Run the relevant tests on the release branch afterwards: a pick that applies cleanly can still depend on something only `main` has. The pick has to be pushed before the release is tagged.

## Git Flow

| Case | Steps |
|---|---|
| Release | Create `release/1.5` from `develop` → merge fixes into it by PR, squashed → merge into `main` with a merge commit → tag `main` → merge `release/1.5` into `develop` with a merge commit |
| Hotfix | Create `hotfix/115-login-timeout` from `main` → merge into `main` with a merge commit → tag `main` → merge the hotfix branch into `develop`, and into any open `release/*`, with merge commits |

- A release or hotfix isn't finished until every one of its merges has landed. Keep the branch and its worktree until then: the host may delete the remote branch after the first merge, and the local copy is what restores it.
- An open release branch needs the hotfix because it was cut before the fix; without it, the release is tested in a state that never ships. Merging the same branch everywhere, rather than copying the fix, lets the release merge into `main` and `develop` later without conflicting with it.
- Closing keywords (`Closes #115`) act only when a PR merges into the repo's default branch, so where that is `develop`, put the keyword in the hotfix's PR into `develop`.

## Bisect from a release

```bash
git bisect start <integration branch> <last good tag>                  # trunk-based
git bisect start --first-parent <integration branch> <last good tag>   # Git Flow
git bisect run <command that fails when the bug is present>
git bisect reset
```

- `--first-parent` stays on the commits that landed on `develop` and skips the ones inside merged release and hotfix branches.
- A tag on a release branch, or on `main` in Git Flow, is usually not an ancestor of the integration branch. Git then says *a merge base must be tested* and checks that commit first; this is expected.
- Bisect in a worktree with no uncommitted changes, because it checks out other commits there.
