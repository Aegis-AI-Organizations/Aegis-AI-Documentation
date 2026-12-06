# Fixer Worker Telemetry

No telemetry exporter or cryptographic audit persistence exists today. The library returns log strings (branch, patched file count, validation and pull request outcome).

## Requirements for a future integration

- remediation job and vulnerability identifiers;
- remediation rule name and generated patch count;
- validation result;
- external provider error class when a Git provider is used.

Every accepted remediation should be traceable from the user action to the generated change and final status. That traceability has to be built when the worker is integrated.
