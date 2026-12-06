# Aegis AI — Introduction

Aegis AI is an **offensive security platform in development**. Its target workflow
maps customer infrastructure, tests a disposable replica and turns evidence-backed
findings into remediation proposals. A pilot is not a production-readiness guarantee.

The platform is built as a set of specialized microservices that communicate over
gRPC and a single REST/SSE edge. This portal is the architectural source of truth
for all of them.

## The problem

Traditional penetration testing is periodic, manual, and expensive. Between two
engagements, infrastructure drifts: new services are exposed, dependencies age,
and configuration changes. Aegis AI targets that gap with a system that:

- keeps a live model of the customer topology through a lightweight agent;
- orchestrates pentest workflows, with availability depending on the deployed workers;
- combines deterministic vulnerability checks with LLM-driven payload generation;
- directs offensive actions at a **digital twin**, subject to sandbox and network controls;
- produces evidence-backed reports; automated remediation remains in progress.

Read [Project Status](./project-status.md) before installation. Replica fidelity,
permissions, network isolation and supported tests must be checked for each pilot.

## How it works, in one paragraph

A customer organization is onboarded and receives a **deployment token**, displayed once.
An **Agent** (Rust) is installed on their infrastructure; it registers through the
**API Gateway** (Go), then streams topology and heartbeats. From the **Dashboard**
(React), an operator starts a scan. The **Brain** (Python) orchestrates the scan as
a durable **Temporal** workflow: it asks the **Deployer Worker** to build a sandbox
replica, runs the **Pentest Worker** and the **Agent Crew** (CrewAI) against it,
persists vulnerabilities and evidence, stores a topology graph in **Neo4j**, and
generates a PDF report. Confirmed findings can be handed to the **Fixer Worker**
for remediation proposals. Everything is scoped to the customer's tenant and
metered through a token ledger.

```mermaid
flowchart LR
    Operator([Operator]) --> Dashboard
    Dashboard -- "REST / SSE" --> Gateway[API Gateway]
    Agent[Aegis Agent] -- "REST + presigned upload" --> Gateway
    Gateway -- "gRPC / mTLS" --> Brain
    Brain --> Temporal
    Temporal --> Workers[Workers + Agent Crew]
    Workers --> Sandbox[(Digital Twin Sandbox)]
    Brain --> Stores[(Postgres · Neo4j · Redis · Object Storage)]
```

## Project context

Aegis AI is an **Epitech Innovative Project (EIP)**, identified as `AEGIS-CORE-2026`.
It is developed as a polyglot, multi-repository system (Go, Python, Rust,
TypeScript) deployed on Kubernetes with a GitOps pipeline.

## Where to go next

| You want to…                             | Read                                                            |
| ---------------------------------------- | --------------------------------------------------------------- |
| Understand the full component map        | [System Architecture](./system-architecture.md)                 |
| Follow a scan from click to report       | [End-to-End Lifecycle](./lifecycle.md)                          |
| Know which repository does what          | [Repositories](./repositories.md)                               |
| Understand the trust and isolation model | [Security Model](./security-model.md)                           |
| Look up a term                           | [Glossary](./glossary.md)                                       |
| Check what is implemented today          | [Project Status](./project-status.md)                           |
| Deploy the platform                      | [Infrastructure · Getting Started](../Infra/getting-started.md) |
| Install the customer-side agent          | [Agent installation](../Agent/install-infrastructure.md)        |
| Call the public API                      | [API Reference](/docs/Swagger-API/aegis-ai-gateway-api)         |
