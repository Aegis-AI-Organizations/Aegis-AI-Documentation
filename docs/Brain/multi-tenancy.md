# Multi-Tenancy

Aegis is a shared-platform system. Customer data is separated by `company_id` across authentication claims, gRPC metadata, database queries and workflow inputs. This page describes the mechanisms that are implemented, and the rules each handler must follow.

## Identity Propagation

1. A user authenticates through the Gateway.
2. Brain issues a JWT containing user identity, role and company.
3. The Gateway forwards the access token to Brain on protected gRPC calls.
4. Brain verifies the identity and applies company filters in each handler before reading or changing data.

## Tenant-Owned Resources

These resources are scoped to a company:

- users and invitations;
- agent deployment tokens and registered agents;
- scans, vulnerabilities, evidences and reports;
- billing balances and ledger entries;
- audit logs.

## Agent Isolation

Agent deployment tokens are company-bound credentials with the format `ag_` followed by URL-safe characters. The backend stores only a hash. After registration, the agent uses its own `agent_secret`; rotating or revoking the deployment token does not disconnect already registered agents.

## Enforcement and limits

- Handlers filter by the company of the verified identity. Privileged exceptions are handler-specific: admin and superadmin may search across companies, and some support roles may pass another `company_id` for agents. There is no separate OAuth-style scope system for this.
- The Gateway scope check is only a first filter; the Brain adds its own role checks, and a refusal there often reaches the client as HTTP 500.
- In SQL and workflows the field is `company_id`; in Neo4j it is the `companyId` property, with identifiers scoped by company or agent.
- Audit entries record the user, company, action, target and IP address.

Isolation depends on every handler applying these filters. It is a development rule, not a guarantee provided by the database.
