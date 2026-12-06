# Email Service & Routing Configuration

This page describes how the Brain sends e-mail (invitations and activation messages) and how incoming routing can be handled. Provider names, quotas and Cloudflare routing are **operator-managed examples**: the repository does not establish which provider, aliases or inboxes are currently active.

---

## 1. How the Brain chooses a transport

At startup the email factory selects a transport in this order:

1. If `AEGIS_EMAIL_API_KEY` is set, it uses the **HTTP email API** (`AEGIS_EMAIL_API_URL`), whatever the environment.
2. Otherwise, if the environment is `production`, it **raises an error**.
3. Otherwise it falls back to **SMTP** (Mailpit in local development).

| Variable                                                   | Description                                                                                           |
| :--------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `AEGIS_EMAIL_API_KEY`                                      | API key for the HTTP email provider; its presence selects the HTTP transport                          |
| `AEGIS_EMAIL_API_URL`                                      | HTTP email API endpoint                                                                               |
| `FRONTEND_BASE_URL`                                        | Base URL used to build activation links                                                               |
| `ONBOARDING_EMAIL_ENABLED`                                 | Enables onboarding e-mails; the code default is `false`, so set it explicitly                         |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | SMTP fallback connection                                                                              |
| `SMTP_USE_TLS`                                             | When `true`, the connection uses `SMTP_SSL` (implicit TLS), **not** STARTTLS                          |
| `SMTP_FROM_EMAIL`                                          | Present in the configuration and manifests, but the inspected factory does not pass it to the service |

The effective sender is the service default, `Aegis AI Team <team@aegis-ai.fr>`. Changing `SMTP_FROM_EMAIL` does not change it. Port 587 with STARTTLS is not what `SMTP_USE_TLS=true` does.

### Modifying outgoing email settings

1. Update the values in the `Aegis-AI-Infra` environment file or the Kubernetes secret that feeds `brain-mvp`.
2. Restart the deployment:
   ```bash
   kubectl rollout restart deployment/brain-mvp -n aegis-system
   ```

Do not rerun `./scripts/setup-env.sh mvp` just to change e-mail credentials. That script is a broad, mutating bootstrap: it also regenerates certificates, installs controllers, patches sync state, performs schema and database steps and recreates the seed Job.

### Known configuration gap

The HTTP email API uses HTTPS (TCP 443), but the Brain's explicit world egress rule in the network policy lists SMTP on TCP 587 only. Verify the effective egress before relying on the HTTP provider in the cluster.

---

## 2. Incoming mail (Cloudflare Email Routing example)

Incoming mail can be forwarded by Cloudflare Email Routing without running a mail server. Whether it is active, and which aliases and destination inboxes exist, is configured in Cloudflare and is not verifiable from the repository.

To change a destination, verify the new destination address in the **Email Routing** page of the zone, then edit the route and save.

---

## 3. Quotas and provider changes

Provider quotas, retention and routing limits change over time and belong to the provider's current documentation. Do not rely on figures copied here.

When swapping providers, add the new provider's SPF and DKIM records first, update the credentials, confirm that delivery works, and only then remove the old DNS records. Deleting the old records first can interrupt delivery. There is no fixed time guarantee for this operation.
