# Proto Quickstart

## Prerequisites and generation

Install Buf. Remote plugins need network access. From the proto repository:

```bash
buf lint
buf build
buf generate
```

Outputs go to `gen/go` and `gen/python`. The Python protobuf plugin is pinned to `v29.3` and the Python gRPC plugin to `v1.70.0`; the Go plugin declarations are not pinned.

Generated files are consumed by `Aegis-AI-Api-Gateway` (Go clients) and `Aegis-AI-Brain` (Python services). Local generation is not identical to the CI run, which post-processes and copies the output.

## Change Workflow

1. Update the `.proto` definition.
2. Regenerate stubs and review the generated diff against the paths the consumers actually import.
3. Update Gateway handlers and Brain services together.
4. Update `openapi.yaml` when the contract is exposed through REST. A proto edit does not update REST, authorization metadata handling or runtime behavior by itself.
5. Add or update tests in both consumers.

## Review Checklist

- Field numbers are stable; reserve removed numbers and names.
- Proto3 defaults differ from field presence: "all new fields are optional" is imprecise, so choose defaults safely.
- Error semantics are documented.
- Tenant and auth metadata requirements are clear.

## Checks are not strict enforcement

The breaking-change action runs with `continue-on-error: true`, and `buf.yaml` ignores `RPC_NO_DELETE`, `MESSAGE_NO_DELETE`, `FIELD_SAME_TYPE` and `FIELD_SAME_CARDINALITY`. A passing pipeline does not guarantee a compatible contract.

## Structured proof contract

The owner repository documents the structured proof contract (English and French). The current main contract adds `Vulnerability.remediation = 11` next to `source` and `proof_level`. This is a contract field: consumer support was not verified end to end.
