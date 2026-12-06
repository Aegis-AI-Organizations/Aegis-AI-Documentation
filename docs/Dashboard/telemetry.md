# Dashboard operational data

The Dashboard displays backend state rather than a separate generic analytics
service. Which views are available depends on the authenticated role.

| View                  | Data source / behavior                                                      |
| --------------------- | --------------------------------------------------------------------------- |
| Agents                | `GET /api/agents/status`; summary loads on mount, not after every heartbeat |
| Scans                 | Scan list/detail APIs, SSE streams and 2.5-second polling                   |
| Findings and evidence | Scan vulnerabilities and vulnerability evidence APIs                        |
| Topology              | Graph API and topology event stream                                         |
| Reports               | PDF download endpoint                                                       |
| Billing               | Balance, ledger and usage statistics                                        |
| Administration        | User/company management and recorded audit entries                          |

SSE updates hook-local state; do not assume it continuously synchronizes a global
Zustand scan store or streams arbitrary worker logs. Reload the agent summary to
see updated counts and last-seen values.

## Current logging risk

The inspected scan-stream hooks append the access JWT to the EventSource URL and
log that URL without a development-only guard. Treat browser console exports and
proxy/access logs as potentially sensitive. Memory-only token storage does not
eliminate this separate disclosure path.

Never put refresh cookies, deployment tokens, runtime secrets or unredacted query
strings into support exports. This is an operating rule, not a claim that the
current implementation already strips every sensitive value.

## Remediation display

The fetched main revision adds an optional vulnerability `remediation` field and
conditional text in the details drawer. Rendering proposal text does not mean
automatic patch application, merge approval or a complete remediation workflow.
