---
name: threat-model
description: Use when security-reviewing a change or designing a security-sensitive feature — systematic threat modeling and vulnerability hunting. Triggers include "security review", "threat model", "is this safe", "audit for vulnerabilities", or any change touching auth, untrusted input, secrets, or the network.
metadata:
  version: "0.1.0"
---

# Threat modeling & security review method

Assume breach. Ask "how can this be abused?", never "does this work?".

## Method

1. **Draw the boundaries.** List trust boundaries (user↔app, app↔db, app↔third-party), every untrusted input (params, headers, files, webhooks, env), and what an attacker would want (data, money, access, disruption).
2. **Trace tainted data.** Follow each untrusted input from entry point to every sink (query, shell, filesystem path, template, deserializer, redirect, log). Vulnerabilities live where tainted data meets a sink without validation.
3. **Run the checklist** — mark every item OK / FINDING / N/A, never skip one:
   - AuthN/AuthZ: every endpoint checks identity AND authorization; no IDOR/BOLA (can user A reach user B's object by changing an id?).
   - Injection: SQL/command/path/template — parameterized, escaped, allowlisted?
   - Secrets: none in code, config, logs, error messages, or client bundles.
   - Crypto: vetted libraries only; no homemade crypto; CSPRNG for tokens.
   - SSRF/deserialization/XXE: outbound URLs allowlisted; no untrusted deserialization.
   - Defaults & errors: deny by default; errors don't leak internals.
   - Supply chain: new/updated deps pinned, reputable, no known CVEs.
4. **Prove findings.** For each: the concrete input or step sequence that triggers it, the impact, and the fix. Suspicion without a path isn't a finding.
5. **Rate honestly.** Critical = exploitable now with severe impact; High = exploitable with effort or serious impact; else Medium/Low. Zero Critical/High = PASS, otherwise FAIL.

## Rules of thumb

- Prefer one proven High over ten speculative Mediums.
- The second-most-common bug is missing authorization on an otherwise-fine endpoint; check every route, not just the new ones.
- If validation happens "somewhere else", find it and cite the line — or it doesn't exist.

## Output

Write `.workspaces/<slug>/THREAT-MODEL.md` in the repo under review, where `<slug>` names the change or system in kebab-case. Create the directory if it doesn't exist. Use `templates/threat-model.md` (relative to this skill) as the skeleton: the checklist keeps every row, and a row that doesn't apply is marked `N/A` with a reason rather than deleted. Strip the template's instruction comments from what you write.

Then, in the reply: the verdict line, the count of Critical/High findings, and the path to the file. Exploit detail lives in the file — don't restate it in chat.
