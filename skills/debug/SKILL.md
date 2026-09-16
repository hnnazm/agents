---
name: debug
description: Use when hunting the cause of a defect — "debug this", "why is this failing", "find the root cause", "this test is flaky", "it worked before", "works locally but not in prod", an investigation into a pasted stack trace or error, or any symptom whose cause is unknown. Hypothesis-driven — reproduce or capture evidence, bound the search, test falsifiable mechanisms, confirm the causal chain, and fix at the defect. Not for deciding whether a bug is worth investigating in the first place, and not for designing the broader test suite around the fix.
metadata:
  version: "0.1.0"
---

# Debug

Find the **defect** — the wrong code, config, or data transition — rather than hiding the symptom. Trace **failure** (observed behavior) backwards through **propagation** (how wrong state travelled) and **infection** (the first wrong state) to the defect. A change at propagation or failure is a mitigation.

The loop is: ground → reproduce or capture → bound → hypothesize → refute → confirm safely → fix → verify.

## 0 — Safety and preflight

- Read project instructions and discover normal build, test, and runtime commands. Inspect the working tree and record existing changes and baseline failures. Never overwrite, reset, clean, or revert work you did not create.
- Start read-only. Get explicit authorization before mutating production, restarting services, repairing data, changing shared infrastructure, generating meaningful load, or fault-injecting outside isolation. Preserve evidence before an authorized repair.
- Capture the minimum needed. Redact credentials, authorization headers, cookies, tokens, personal data, and sensitive payload fields from commands, logs, reports, and scratch files; respect access and retention requirements.
- Prefer staging, replay, a disposable environment, or one scoped request. Stop if an experiment could amplify the incident, damage data, or invalidate evidence. Revert only your own temporary edits with targeted changes.

## 1 — Route by symptom

Choose the closest class, then read **only its subsection** in `references/playbooks.md`; read more than one only when needed.

| Symptom | First move | Trap |
|---|---|---|
| Crash / exception | Inspect the throwing state, then probe backwards through owned frames | The throwing frame is where it surfaced, not where it broke |
| Wrong output | Diff against a correct run, then minimize input | Reading top-down hoping to spot it; you will read past it |
| Regression | Bisect the relevant code, dependency, config, data, infrastructure, or time delta | Picking a change because it looks suspicious instead of testing the range |
| Local works, elsewhere fails | Diff artifact, input, config, identity, platform, scale, and runtime behavior | Assuming the deployed artifact is the code you are reading |
| Intermittent / flaky | Measure rate and correlations; inspect ordering, shared state, timing, and limits | A fix that "seems to help" against an unmeasured base rate |
| Slow | Profile or trace | Optimizing whatever you were already reading |
| Resource growth | Diff snapshots across time | Blaming the biggest allocator; the leak is whatever grows |
| Bad stored data | Preserve a sample, then bound the write path | Repairing the data before capturing it destroys the evidence |
| Load-only | Reproduce safely with representative load; inspect queues, pools, limits, and retries | A passing unit test read as evidence of correctness |
| Observation-sensitive | Use minimally perturbing sampling, tracing, ring buffers, or replay | A probe that changes the timing you are measuring |
| Integration / network | Compare a redacted boundary exchange with an equivalent replay | Treating one non-equivalent replay as proof of ownership |
| Build / dependency | Use a clean project-supported environment and diff resolved dependencies | Clearing caches without recording what was stale |
| Production / distributed | Use telemetry and one complete failing trace; allow interacting conditions | Forcing one root cause onto interacting conditions |

## 2 — Ground the symptom

- Record exact input/action, expected and actual results, redacted error text, version, environment, first occurrence, and frequency. Treat the reporter's diagnosis as a hypothesis.
- Inspect the primary artifact: full stack, trace, core, plan, corrupt record, or boundary exchange. Read the error text through completely and then again, including the parts you assume you already know — skimming a message that named the answer is the most common way a session starts in the wrong place.
- Check branch/commit, deployed artifact, rebuild state, process/port, config source, flags, cache, dependency resolution, and whether the target test executes. Restore only your own check.
- Define correct behavior from a specification, invariant, known-good run, or independent calculation. If it is disputed, report a specification question.

## 3 — Establish evidence

Reproduction has independent dimensions, not mandatory rungs:

| Dimension | States |
|---|---|
| Observability | report → captured event/trace → replayable |
| Repeatability | once → intermittent with rate → on demand |
| Reduction | original → smaller → 1-minimal |
| Automation | manual → scripted predicate → failing test |
| Provenance | unknown → bounded window → causal change bisected; N/A if not a regression |

**Stop climbing a dimension the moment more of it would not change your next move.** In practice the usual targets are: the real failing event observed at least once, because a report alone is never evidence; repeatable on demand, or intermittent with a measured rate; reduced until every remaining element is plausibly relevant, and 1-minimal only when that is cheap or the mechanism is still unclear; automated to a scripted predicate before bisecting and to a failing test before fixing; provenance bounded to a window, narrowed to a specific change only when the window is still too wide to read. Climbing further is not rigour, it is cost.

Use an environment whose materially relevant state you can assert. For regressions, compare known-good and known-bad points when safe and affordable; commit bisection is not universal. Write a failing test early when cheap and confirm the reason it fails. Minimize, but retain the original case because reduction can change the mechanism.

If local reproduction fails, use evidence from a real event. If the failure is neither reproducible nor observable, stop speculative fixing and add safe instrumentation. For intermittents, record failures/runs plus seed, order, host, concurrency, input, and time correlations.

## 4 — Bound and test

Use cheap cuts first: enumerate changed code/dependencies/config/data/infrastructure/upstreams/time boundaries; build IS and IS-NOT sets for what, where, when, and extent; and probe the execution path for the last-correct → first-wrong transition. Start from artifacts, not ticket theories.

Keep a journal for non-trivial investigations:

| # | Mechanism hypothesis | Would be false if | Cheapest discriminating experiment | Result / eliminated space |
|---|---|---|---|---|

For each iteration, state one concrete mechanism and the kill condition that would prove it false — **before** running anything. A claim with no kill condition is not a hypothesis, and naming one afterwards is how an experiment gets read as confirming whatever you already believed. Choose the cheapest safe observation or intervention, change one controlled variable, restore only your change, and record what the result eliminates. For stochastic failures, collect enough samples before judging an experiment.

Bisect the cheapest axis: time, execution path, input, environment/config, or data. **Path bisection is the most skipped and usually the most valuable**: each probe asks only *is the state already wrong here?*, so ten of them bracket a thousand-step execution and converge on the last-correct → first-wrong transition. Aim probes with your hypothesis while the priors hold; after two or three uninformative guided probes, use midpoint bisection.

Choose instruments by evidence quality and perturbation, not hierarchy. Debuggers/watchpoints fit deterministic local failures; assertions, structured traces, sampling, replay, and post-mortem artifacts may be stronger for async, intermittent, optimized, production, or distributed failures. Use project commands and identify invented invocations.

After three refuted hypotheses in one area, switch axis, test a free assumption, explain the chain from the start, or instrument and wait. Timebox expensive phases and state what evidence would resume work. Never shotgun changes, silently suppress symptoms, trust summaries over artifacts, or declare victory on one green run.

## 5 — Confirm safely

A confirmed cause needs evidence for **all three**. Two of them is a coincidence that survived scrutiny, not a cause.

- **Whole chain:** defect → infection → propagation → failure, without an unexplained jump.
- **Counterfactual:** safely introduce/remove the condition in isolation. If that is unsafe or impossible, substitute replay, a natural experiment, a controlled substitute, or converging independent observations — but the substitute must still make a prediction that *could have come out wrong and did not*. Evidence already in hand when the hypothesis was formed corroborates it rather than testing it, and a gate passed on corroboration alone is the exact shape confirmation bias takes. Name the substitute and its confidence limitation wherever the cause is reported, so it never reads as a direct counterfactual. Never recreate damaging production conditions just to pass this gate.
- **Exact shape:** explain the specific error/value/frequency and why IS-NOT cases stayed healthy.

Otherwise report an unconfirmed hypothesis. Choose the causal model from evidence: failures, including deterministic ones, may have one defect or interacting conditions. For interactions, identify necessary/removable conditions, how they combined, and what normally prevented failure.

Generalize a confirmed defect into a searchable class and inspect nearby occurrences. Fix only occurrences justified by the evidence; record unrelated or riskier work as follow-up.

## 6 — Fix and verify

Prefer a regression test that fails before the fix for the right reason. Fix at the defect; label downstream emergency changes as mitigations with cost and follow-up.

Where applicable, verify that the test fails with only the fix absent and passes with it present, the minimized reproduction passes, the exact reported case passes, and the relevant suite is no worse than baseline. Mark inapplicable checks with a reason.

For intermittents, state a confidence target. `(1-p)^n` applies only when the pre-fix rate is stable and runs are sufficiently independent. Otherwise sample across correlated dimensions and report pre/post distributions.

Remove temporary instrumentation. Retain telemetry only when diagnostic value justifies performance, privacy, retention, and operational cost.

## Output

Default to a short summary matched to the actual outcome:

| Outcome | Include |
|---|---|
| Confirmed and fixed | Defect location/key, chain, fix/mitigation level, counterfactual evidence (direct, or the substitute and its limitation), original-case result, uncertainty |
| Confirmed but unfixed | Defect, chain, confirmation limits, why no fix, next action |
| Interacting factors | Necessary/removable factors, combination, containment/change, verification, remaining exposure |
| Unresolved | Evidence state, ruled-out set, hypotheses labelled unconfirmed, instrumentation, next trigger |

Never invent a defect, fix, passing case, or certainty.

Write the durable record to `.workspaces/<slug>/ANALYSIS.md` in the affected repo, where `<slug>` names the bug in kebab-case (`login-500`, `export-timeout`). Create the directory if it doesn't exist. Use `templates/analysis.md` (relative to this skill) as the skeleton, and strip its instruction comments from what you write.

**If `ANALYSIS.md` already exists, append below what is there — never truncate it.** A triage session writes the symptom, severity, and recommendation above; your sections continue the same document. Standalone, write the context block first so the file stands on its own. Include only the sections the outcome supports: an unconfirmed cause is reported as unconfirmed, not dressed up.

Then, in the reply: the outcome, the defect location, and the path to the file. The journal and the evidence detail live in the file — don't restate them in chat.
