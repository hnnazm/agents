# Threat Model: <change or system>

- Scope: <diff, endpoints, component, or system reviewed>
- Date: <date>

## Boundaries & assets
- Trust boundaries: <user↔app, app↔db, app↔third-party, …>
- Untrusted inputs: <params, headers, files, webhooks, env, message queues>
- Attacker goals: <data, money, access, disruption>

## Tainted-data traces
<!-- One line per untrusted input: entry point → sinks it reaches → what validates it, with file:line. This is where vulnerabilities live. -->
- `<input>` → <sink> · guarded by `<file:line>` / **unguarded**

## Checklist
<!-- Mark every row. Do not delete rows; N/A needs a reason. -->
| Check | Status |
|---|---|
| AuthN/AuthZ on every changed route (incl. IDOR/BOLA) | OK / FINDING / N/A |
| Injection — SQL, command, path, template | |
| Secrets in code, config, logs, errors, or client bundles | |
| Crypto & randomness (vetted libs, CSPRNG for tokens) | |
| SSRF / deserialization / XXE | |
| Defaults & error handling (deny by default, no internal leakage) | |
| Supply chain — new/updated deps pinned, reputable, no known CVEs | |

## Findings
<!-- Repeat per finding, worst first. Suspicion without a trigger path is not a finding. N/A if none. -->
### F1 [<Critical|High|Medium|Low>]: <title>
- Where: `<file:line>`
- Impact: <what an attacker gains>
- Trigger: <the concrete input or step sequence>
- Fix: <remediation>

VERDICT: <PASS | FAIL — n critical/high>
