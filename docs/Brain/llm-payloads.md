# LLM Payload Assistance

LLM-assisted logic in Aegis lives in the **Agent Crew** worker (planning, reporting and remediation text). The deterministic offensive checks live in the **Pentest** worker. No direct LLM payload-generation path was found in the Pentest worker.

The guidance below is a safety policy for operators and developers. It is **not** an automatic redaction mechanism implemented in the code.

## Policy

- Do not send secrets, customer credentials, tokens or raw private data to external model providers.
- Run offensive payloads only inside controlled scan sandbox workflows.
- Base evidence on recorded tool output, not on model claims.
- Require deterministic validation before marking a vulnerability as confirmed.

## What the code does

- The Pentest worker runs deterministic checks (basic SQL injection and reflected-XSS probes, sqlmap, Nikto, CVE-tagged Nuclei templates) and returns results in the Temporal activity result. It does not upload evidence objects.
- The Crew verifies that proposed findings match recorded tool outputs, applies host and port scope checks, and produces typed findings with source, proof level and remediation text.
- A deterministic remediation fallback exists in Brain; the Crew's own remediation text takes part when available.

Allowed prompt context should stay limited to technical metadata such as service type, version, error class, HTTP status patterns and sanitized response snippets.
