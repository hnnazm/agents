# Playbooks and techniques

Per-symptom playbooks first, then the named techniques the main skill refers to. Read the subsection that matches; ignore the rest. The safety and workspace rules in `../SKILL.md` apply throughout: use isolated environments for perturbing experiments, preserve existing work and evidence, and redact sensitive captures.

## Symptom playbooks

### Crash or unhandled exception

Usually a contract violated upstream of where it blew up — a null/None that a caller was supposed to exclude, an unchecked index, a type that arrived in the wrong shape. **First move:** read the *whole* stack bottom-up and find the last frame you own; that is where to start, not the top. Then space-bisect backwards: at the midpoint of the path from entry to throw, is the offending value already wrong? **Instrument:** break on the exception type, not on a line — most debuggers and runtimes support it, and it lands you at the moment of failure with the state intact. **Trap:** "fixing" it by guarding the throwing line, which relocates the failure to wherever that bad value is next used.

### Wrong result, no error

The hardest class, because there is no pointer. **First move:** differential debugging — find *any* environment, version, input, or record where the result is correct, then diff the two runs (inputs, config, intermediate values, queries issued). **Second move:** minimize the input until removing anything makes the wrongness disappear; that boundary usually names the responsible field or branch. **Instrument:** assert the invariant you believe holds, at several points along the path — the first assertion to fire is the infection point. **Trap:** reading the code top-down looking for a mistake. You will read past it; you have read past it before.

### Regression — "it worked before"

**First move:** after the safety and baseline preflight, bisect the cheapest relevant time delta before broadly reading code. Get a known-good point, a known-bad point, and a reliable predicate, then use `git bisect run` when commits are the changing axis. **If the range spans a dependency bump**, inspect or bisect the resolved dependency change separately. **If code did not change**, the delta may be data, config, an upstream API, infrastructure, or a clock/calendar boundary; bisect that axis instead. **Trap:** choosing a change because it looks suspicious rather than testing the range.

### Works locally, fails elsewhere

Treat the environment difference as the first search boundary, not proof that the code is innocent: platform-dependent branches, races, undefined behavior, and scale-sensitive code can still be the defect. **First move:** diff runtime and dependency versions, environment variables, feature flags, config precedence (which file actually won?), file system case-sensitivity, locale, timezone, clock skew, resource limits, network egress and DNS, permissions and identity, and the *shape and scale of the data*. **Second move:** shrink the gap — run the broken environment's image locally when authorized, or replay a safe representative input against an equivalent environment. **Trap:** assuming the deployed artifact is the code you are reading. Verify the running version and commit hash from inside the environment.

### Intermittent, flaky, or racy

**First move:** quantify. Run it n times, record the failure rate and sampling conditions, and keep both — they are the baseline for whether a change helps. **Then:** look for shared mutable state, test-ordering dependence (does it fail in isolation? does the order matter?), real clocks and sleeps, unawaited async work, connection or thread pools, and non-deterministic iteration order. **Instrument:** emit redacted correlation id, thread/task id, and timestamps at each step; the interleaving is the evidence. In an isolated environment, widen the window with parallelism, jitter, smaller pools, or shorter timeouts; do not generate load or perturb shared production solely to reproduce it. **Trap:** the fix that "seems to help" over ten runs when the base rate was 1-in-20, or treating correlated runs as independent evidence.

### Slow

**First move:** measure before reading. Profile, or get a distributed trace, and find where the time actually goes — the answer is regularly not in the code anyone suspected. **Then:** classify — is it one slow thing, N+1 repetitions of a fast thing, queueing/contention, or waiting on I/O? Each has a different fix and they are not interchangeable. **Instrument:** compare the slow case against a fast case with the same code path (differential again); look at the percentile that hurts, not the mean. **Trap:** optimizing whatever you were already looking at, and micro-optimizations that leave an N+1 in place.

### Memory, handle, or connection growth

**First move:** confirm it is growth, not a plateau — take snapshots over time and diff them; a single snapshot cannot distinguish a leak from a large cache. **Then:** group retained objects by allocation site and find what holds the reference (listeners never removed, caches without bounds, closures capturing a large scope, connections not returned to the pool, files not closed on the error path). **Trap:** blaming the biggest allocator. The leak is whatever *grows*, which is often small and frequent.

### Bad data at rest

**First move:** find the write path, not the read path where you noticed it. **Then:** bisect data — take one corrupt record and one good one, diff every field, and identify what the corrupt set shares. Check the time boundary: when did the first bad record appear, and what shipped or ran then? **Also check:** concurrent writers, partial failures with no transaction, migrations, and retries that are not idempotent. **Trap:** repairing the data before capturing a copy of it — that is the evidence, and once you fix it, you cannot study it.

### Integration, third-party, or network

**First move:** capture the minimum boundary exchange needed to compare behavior, including relevant headers, while redacting authorization, cookies, tokens, personal data, and sensitive body fields. Assume nothing about what your client sends. **Then:** replay an equivalent request outside the application when safe and permitted, preserving credentials, network path, timing, and state only to the degree required. A different result narrows the boundary but does not assign ownership: client behavior, identity, proxying, timing, replay protection, and service state may differ. **Check:** timeouts and retries, TLS and certificate chains, proxies, redirects, content negotiation, pagination, rate limits, and clock skew on signed requests. **Trap:** trusting either the client abstraction or one non-equivalent replay as proof of which party owns the defect.

### Build, toolchain, or dependency

**First move:** reproduce with a clean checkout in a clean cache. Half of this class is stale state. **Then:** diff the resolved dependency tree (not the manifest — the lockfile/resolution output) against a working one; look for a transitive bump, a duplicated package at two versions, a platform-specific binary, or a postinstall step. **Trap:** deleting caches to make it go away without recording what was stale — you will hit it again and know nothing more.

### Production-only in a distributed system

**First move:** use authorized telemetry as the primary instrument and run the analysis loop: define what you are asking, visualize the anomaly, group and filter by permitted high-cardinality dimensions (tenant, host, version, region, endpoint) to find what the failing population shares and the healthy one does not, then repeat on the narrowed set. Avoid copying identifying dimensions into reports. **Then:** pull one access-controlled, redacted trace of a real failing request and walk it end to end — it is a ready-made space bisection with timings attached. **Trap:** forcing a single root cause onto an interaction, or assuming a distributed system cannot still contain one ordinary code defect.

## Techniques

**Delta debugging (ddmin).** Given a failing input, split it in half; test each half. If one half still fails, recurse on it. If neither does, increase granularity (quarters, eighths) and test each complement. Stop when removing any single element makes the failure disappear — that is a 1-minimal failing input. Works on anything decomposable: rows, characters, config keys, feature flags, test-suite membership, patch hunks.

**Saff squeeze.** Start from an automated failing test at too high a level. Inline the method under test into the test body; add an assertion *earlier* than the existing one, on an intermediate value; delete everything the failure no longer needs. Repeat. The test shrinks toward the defect, and stops when one more inline would lose sight of it. Especially good when a reliable test exists but the failing layer is unknown.

**Wolf fence / space bisection.** Put a probe halfway along the path from input to failure that answers exactly one question: *is the state already wrong here?* Wrong → the defect is upstream; right → downstream. Repeat on the surviving half. Ten probes bracket a thousand-step execution. The probe can be a breakpoint, trace, log line, or assertion; choose the least-perturbing option, and retain it only if its long-term value exceeds its operational and privacy cost.

**`git bisect run`.** Turn a reliable automated predicate into a script exiting 0 for good and 1 for bad, then `git bisect start <bad> <good>` and `git bisect run ./script`. The output identifies a causal change boundary to inspect and confirm; it does not by itself prove the defect. Three traps can silently waste or damage the run:

- **Map only build/import failure to 125.** A predicate written as `run_the_test || exit 125` sends *every* failure — including the legitimate "bad" signal — to skip, so bisect skips the entire range and reports nothing useful while looking like it worked. Branch on the exit code explicitly: build/collect error → 125, test failed → 1, test passed → 0.
- **Protect the worktree first.** Inspect status and preserve all pre-existing work. Generated output (`__pycache__`, `target/`, `dist/`, coverage files) can make checkout refuse mid-bisect; suppress its generation and remove only artifacts you positively identify as produced by your own predicate. Never use `git reset --hard` or `git clean` to force the bisect through unknown work.
- Keep the predicate script *outside* the worktree, or bisect will check it out from under itself. Record the starting branch/commit and run `git bisect reset` when done; if the checkout is not safe to move, use a disposable clone or worktree instead.

**IS / IS-NOT.** Two columns, four rows — *what*, *where*, *when*, *how much*. Fill both sides: "fails for tenant A" **and** "does not fail for tenants B–Z"; "started Tuesday 14:00" **and** "was fine until then". Then write a third column, *distinctions*: what is true of the IS side and not the other. Hypotheses come from the distinctions, and you will usually find you can eliminate most of the codebase on the first pass.

**Differential debugging.** Any two sufficiently comparable runs where one works and one does not provide a search boundary. Diff the minimum relevant inputs, environment, intermediate state, emitted queries, network calls, and output. Progressively make the failing run more like the passing one, one controlled change at a time; a change that flips behavior narrows the causal delta but still needs chain confirmation.

**Fault injection to confirm.** In an isolated environment, and only when the blast radius is acceptable, create the candidate condition deliberately in a healthy case — set the field to the suspect value, drop the config key, add latency, or force the race. If an equivalent intervention does not produce the predicted failure, the hypothesis is weakened or wrong; first check that the intervention actually recreated the relevant condition. Never inject a damaging condition into production solely to complete an on/off test. When direct injection is unsafe or impossible, use replay, a natural experiment, a controlled substitute, or independent converging evidence and state the limitation.

**Assertion and invariant injection.** When you cannot step through (production, async, distributed), encode the invariant you believe holds and let the system report where it breaks. Decide deliberately whether violation should stop execution or emit telemetry, and retain the probe only after assessing performance, privacy, and failure-path impact. It can convert an unreproducible bug into captured evidence on the next occurrence.

**Record and replay.** When the failure is real but not reproducible, capture the minimum sufficient evidence instead: privacy-configured session replay for UI, deterministic replay debuggers for native, or a redacted request/payload capture at the boundary. Define access and retention, and never log a full input merely because it is convenient. Replay converts an observation problem into an experiment problem, provided the capture preserves the mechanism under investigation.

## Where the capabilities usually live

Examples of what to search for, **not** commands to run. The skill names capabilities precisely because the binding is the project's decision — check the repo's task runner, test config, and CI first, and prefer whatever it already uses over anything below.

| Capability | Usually called |
|---|---|
| Interactive debugger | `pdb`/`debugpy` (Python), `delve` (Go), `lldb`/`gdb` (native, Swift), `node --inspect` (JS/TS), `jdb`/IDE attach (JVM), `rdbg` (Ruby) |
| Break on raised/uncaught exception | A debugger setting, not a flag — "break on throw", "catch throw", `--pdb` style test-runner options |
| Post-mortem on an already-thrown error | `pdb.pm()`, core dumps plus `gdb`/`lldb`, JVM heap/thread dumps, crash reporters |
| Watchpoint / data breakpoint | `watch` (gdb/lldb/delve); in managed runtimes, usually a property setter or proxy you add temporarily |
| Reverse execution | `rr` (Linux native), WinDbg Time Travel Debugging, some managed-runtime replay tools |
| Asserted-clean environment | The repo's devcontainer, `docker`/`podman` run, `nix develop`, a fresh CI job, a no-cache rebuild target |
| Profiler | Language-native sampling profilers, or the platform's tracing (`perf`, `dtrace`, browser devtools, APM) |

If none of the above is installed and installing it is disproportionate, use assertions or privacy-reviewed structured telemetry at the same probe points. In the summary or report, name the instrumentation and its limitations because they bound what the evidence can show.
