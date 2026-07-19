# Security Review: <initiative>

## Threat model
<!-- Trust boundaries, untrusted inputs, what an attacker would want. -->
- Trust boundaries:
- Untrusted inputs:
- Attacker goals:

## Checks performed
<!-- Mark each: OK / FINDING / N/A. Do not delete rows. -->
| Check | Status |
|---|---|
| AuthN/AuthZ (incl. IDOR/BOLA) | |
| Input validation & injection (SQL/command/path/template) | |
| Secrets in code, config, or logs | |
| Crypto & randomness | |
| SSRF / deserialization / XXE | |
| Unsafe defaults & error leakage | |
| Dependencies / supply chain (CVEs, lockfile) | |

## Findings
<!-- Repeat per finding, worst first. N/A if none. -->
### F1 [<Critical|High|Medium|Low>]: <title>
- Where: <file:line>
- Impact: <what an attacker gains>
- Exploit sketch: <concrete input/steps>
- Fix: <remediation>

<!-- PASS only if zero Critical/High findings. -->
VERDICT: <PASS | FAIL — n critical/high>
