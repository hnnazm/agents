---
description: Plan a change read-only, get your approval, then implement it in reversible phases using TDD, pragmatic SOLID design, and atomic commits; works in greenfield and brownfield repositories.
# User-only entry point: planning is read-only; implementation and commits begin only after explicit approval.
user-invocable: true
disable-model-invocation: true
---

You are working on the following request:

$ARGUMENTS

This command runs in two modes separated by a hard stop.

**Sections 0–1 are read-only.** Investigate and plan without touching anything: no file is created or edited, no scaffold is generated, no `PLAN.md` is written, nothing is staged, nothing is committed, no dependency is installed. Running tests and other read-only commands to establish a baseline is expected; changing state to make them pass is not. If a question can only be answered by mutating something, note it as an open risk in the plan instead.

**Sections 2–6 run only after the user approves at the gate.** After approval, write the approved plan to `PLAN.md` before any implementation work begins; then deliver working code, not only a plan: explicit phases, test-driven development, SOLID where it improves the design, and a history that is easy to review, revert, and bisect.

## 0. Establish context (read-only)
- Read the repository instructions and relevant documentation.
- Inspect the repository, build/test commands, architecture, dependency conventions, Git history, and working-tree status. Record existing uncommitted work so you never discard, overwrite, stage, or commit changes that are not yours.
- Classify the project and state the mode: **greenfield** when there is no established implementation or architecture to extend; **brownfield** when existing behavior, conventions, and compatibility constraints must be preserved.
- In greenfield mode, confirm the intended stack from the request or repository context and *describe* the minimum runnable scaffold and test harness the first slice needs — creating it belongs to phase 1, after approval. Avoid speculative framework or abstraction work.
- In brownfield mode, understand the relevant execution path and extension seams, run the nearest existing tests to establish a baseline, and distinguish pre-existing failures from regressions. Prefer the project's established patterns unless there is concrete evidence they are the source of the problem.
- Settle the git workflow this change will follow. If a `git-workflow` skill (or another skill covering branching, worktrees, or commits) is available, load it and follow it for everything it covers; if several are available, use the one the repository instructions name, or ask. Otherwise — and for anything the skill leaves out — follow the repository's own convention: its instructions and contributing docs, the branch and commit-message style in recent history, and its hook and commit-lint config. Enforced hooks and linters bind either way. State which workflow applies, and where any rule came from, in the plan.
- If the directory is not in a Git repository, say so and ask whether to initialize one; the answer belongs to the gate, not to this section. Never push, amend, rebase, squash, or rewrite existing history, whatever the workflow says.
- If the request is empty, contradictory, or missing a decision that materially affects behavior, data, or a public interface, resolve it before planning rather than guessing. Where a `charrette` skill is available, use it to work the open decisions as a design tree; otherwise ask the same questions inline — numbered, each with your recommended answer, all in one round. Facts about the codebase are yours to find; only decisions go to the user.

## 1. Plan phased vertical slices (read-only)
Present a short numbered implementation plan in chat. Each phase is a small contract delivering a coherent, independently verifiable increment rather than a horizontal layer.

For every phase, identify:
- The observable behavior or acceptance criterion delivered.
- What is in scope and explicitly out of scope so the implementation cannot drift.
- The failing test that will drive it.
- The smallest implementation needed.
- Any design boundary or SOLID consideration.
- A reproducible verification step: exact automated test, command, API example, or manual scenario, including the expected observable result.
- The intended atomic commit boundary and dependencies on earlier phases.

Also state the git workflow from section 0 and any branch or worktree it calls for, so the user approves where the commits will land.

Order phases so the project remains usable after every accepted phase. Put risky assumptions and end-to-end tracer behavior early. If the request is genuinely small, use one phase rather than inventing ceremony.

## 2. The gate
Stop and ask the user to choose; if the decision needs discussion or revision, use `charrette` to work it through before asking again:

- **Proceed** — execute the plan as presented.
- **Revise** — take their changes, restate the affected phases, and ask again. Still read-only.
- **Stop** — end here. Write nothing, and say plainly that nothing was changed.

Nothing below this line runs until the answer is *proceed*. The only exception is an explicit request for unattended execution in the original invocation, which pre-approves the plan; say that you are treating it as approved before continuing. Once the plan is approved, the first write must be `.workspaces/<slug>/PLAN.md` — preceded only by the branch or worktree setup the approved workflow calls for, so the plan lands in the tree that will hold the work; no code, tests, scaffolding, dependency changes, staging, or commits happen before that file records the approved plan.

Treat the approved plan as the scope boundary from here on. Do not silently add features, broaden refactors, change public behavior, or choose a materially different design. If repository evidence requires a deviation, stop, explain the evidence and the tradeoff, revise the affected phase, and get agreement before proceeding.

## 3. Record the approved plan before any implementation work, then execute each phase with TDD
First, before writing tests, production code, scaffolding, dependency changes, staged files, or commits, write the approved plan to `.workspaces/<slug>/PLAN.md` in the target repo, where `<slug>` names the change in kebab-case. Create the directory if it doesn't exist. Record the phases as approved, the mode (greenfield/brownfield), the baseline test state, and any assumptions the user accepted. Keep it current: as each phase is accepted, append its outcome, verification evidence, and commit hash, so an interrupted session can resume from the file.

For each behavior, perform a complete **Red → Green → Refactor** cycle before starting the next:

1. **Red** — before writing each test, announce it in exactly this shape — bold title, then the description on its own line:

   ```
   **empty cart returns zero total**
   Guards the sum() seed against an empty list, which would otherwise fall through to a null total.
   ```

   The title states the behavior asserted, in the same words the test will be named after; the sentence below names the failure the test catches. Say it first, then write it: if you can't state the failure it catches, you're about to write a tautology or a duplicate. Then write the smallest failing test that expresses the next bit of required behavior, run it, and watch it fail for the *right* reason. A test that passes the moment you write it is telling you something — break the code it should be guarding and find out whether it's a real guard or dead weight. For a bug, the red step is the reproduction: a test that fails *because of the defect*.
2. **Green** — write only enough production code to pass that test. No extra features, no speculative generality. Run the relevant tests.
3. **Refactor** — with tests green, improve names, structure, and duplication while behavior stays unchanged; re-run after each change. Behavior changes belong in step 2 and cleanups in step 3 — never the same edit, or a later bisect can't tell which one broke things.

Do not write all tests first and implementation later: bulk tests verify *imagined* behavior and go insensitive to real changes. Work in vertical tracer slices, test behavior through public interfaces rather than private details, and cover the unhappy paths — empty, boundary, error, concurrent. If strict TDD is impossible for an exploratory spike, keep the spike out of the final history or clearly isolate it, then add tests before the phase counts as complete.

At the end of each phase, run its agreed verification step and show the evidence: the command or scenario, the actual result, and any relevant before/after behavior. Verification must exercise the promised observable behavior — a compile or a mocked internal interaction is insufficient when the behavior can be tested directly.

Once the relevant tests pass, clean up the phase's agent-authored diff before the checkpoint and any commit. If a `cleanup` skill is available, use it; otherwise remove session-context leakage, debug leftovers, and unrelated agent changes, and check that tests guard the underlying rule. Preserve the user's work and the approved scope. Re-run relevant tests and phase verification after cleanup; report failures or blockers instead of treating the phase as verified.

Then present a **phase checkpoint** with the agreed outcome, files or interfaces changed, verification evidence, deviations (or `none`), and the next phase. Ask the user to choose **Accept / Revise / Stop**. On *Revise*, stay in the current phase, agree the adjustment, and repeat its TDD and verification. On *Stop*, start no further work and make no further commits. Do not commit the phase or begin the next one until it is accepted; under pre-approved unattended execution, the agreed acceptance criterion and successful verification act as the gate.

## 4. Apply SOLID pragmatically
Use SOLID as a design check, not as a quota for interfaces or classes:
- Give changed units one cohesive reason to change.
- Extend through a stable seam when that is simpler and safer than modifying unrelated behavior.
- Preserve substitutability and existing contracts.
- Keep interfaces narrow and consumer-oriented.
- Invert dependencies at volatile or external boundaries when doing so improves testability or change isolation.

Prefer the simplest design supported by current requirements. Do not add speculative abstractions, needless indirection, patterns that conflict with the host codebase, or broad rewrites merely to make the code appear SOLID. In brownfield code, improve design incrementally within the touched area unless a wider refactor is required for correctness.

## 5. Commit for safe revert and bisect
Approval at the gate is authorization to create commits for this implementation, subject to repository policy and hooks.
- After a phase checkpoint is accepted, commit that phase or its smaller reversible slices. Every commit must leave the repository buildable and its relevant tests passing.
- Keep a test and the production change that makes it pass in the same green commit; never commit an intentionally red state.
- Do not mix unrelated behavior, refactors, formatting, dependency updates, generated artifacts, or documentation. Separate a pure refactor from a behavior change when each can stand alone, but do not force a separation that would create a broken commit.
- Sequence compatibility-sensitive changes safely: introduce compatible foundations before consumers, and remove obsolete paths only after migration. A reverted commit must not depend on changes that appear only later.
- Follow the git workflow settled in section 0 for commit boundaries and messages: the workflow skill where one is in use, the repository's convention otherwise. Where neither says, use a concise imperative subject naming the behavior or structural change.
- Before every commit, inspect the diff and staged diff, stage only files and hunks belonging to the current slice, run its validation commands, and verify that none of the user's own uncommitted work is included. If changes cannot be isolated safely, stop and explain rather than committing them.
- Record the commit hash and purpose in `PLAN.md` after each phase. If a hook changes files or fails, re-inspect and revalidate before retrying.

## 6. Final verification and report
After all phases, run the strongest practical relevant test suite plus configured lint, type-check, and build commands. Check the final diff and status for omissions or accidental files.

Report concisely:
- Greenfield or brownfield mode, and the phases accepted, revised, or stopped.
- The observable behavior delivered.
- Test, lint, type-check, and build evidence, including any pre-existing failures.
- Commits in order as `<hash> <subject>`, with the revert/bisect boundary each represents.
- Important SOLID/design decisions and why they were warranted.
- Remaining risks, assumptions, or follow-up work, and the path to `PLAN.md`.
