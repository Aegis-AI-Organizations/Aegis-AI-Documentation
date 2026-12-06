# Fixer Worker Quickstart

The Fixer is a library prototype. Its tests validate the library; the executable does not run a functional worker.

## Local Development

```bash
go test ./...
go run ./cmd/fixer
```

`go run ./cmd/fixer` prints startup text and exits.

## Container Build

```bash
docker build -t aegis-worker-fixer .
```

## Integration still needed

- Register the remediation as a Temporal activity.
- Provide a concrete scanner for validation.
- Provide repository credentials and clone authentication.
- Add orchestration from Brain, with approval handled outside the worker.

Add unit tests for every remediation rule, keep output structured and return actionable errors instead of panicking.
