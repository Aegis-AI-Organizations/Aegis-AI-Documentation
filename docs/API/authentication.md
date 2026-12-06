# Authentication

The API Gateway uses short-lived JWT access tokens for browser/API requests and an HTTP-only refresh cookie for session renewal. Agent traffic uses a separate deployment-token and agent-secret flow documented in the Agent section.

## User Session Flow

1. `POST /api/auth/login` validates credentials through the Brain auth service.
2. The Gateway returns `access_token` in the JSON response.
3. The Gateway sets `refresh_token` as an HTTP-only cookie.
4. The Dashboard sends `Authorization: Bearer <access_token>` on protected requests.
5. `POST /api/auth/refresh` issues a new access token from the cookie. The refresh token itself is **not** rotated and no replacement cookie is set.
   The cookie lasts 7 days and is HTTP-only. In release mode it is `Secure` with `SameSite=None`; otherwise it is not `Secure` and uses `SameSite=Lax`.
6. `POST /api/auth/logout` attempts to revoke the server-side refresh token; backend errors during revocation are ignored.

## First Login Activation

Invited owners and users activate their account with:

```http
POST /api/auth/setup-password
```

The request contains the invitation token and the new password (at least 8 characters, with an uppercase letter, a digit and a special character). For company owners,
the response also includes `agent_token`, displayed once and usable for agent
registration until rotation or revocation. Unlike the invitation token, it is not
consumed by a single use. Invited collaborators do not receive an agent token.

## Collaborator Invitations

Collaborators are not created with a temporary password. Organization owners invite them with the tenant route; administrators can use the admin route:

```http
POST /api/users/invitations
POST /api/admin/users
```

Do not send the legacy `password` field: the invitation flow ignores it.

The Brain creates the user in `pending_activation`, stores only a hashed one-time invitation token, and sends the activation email. The collaborator then uses `/api/auth/setup-password` to define their own password.

## Roles

Current roles are:

| Role             | Typical scope                                    |
| ---------------- | ------------------------------------------------ |
| `superadmin`     | Platform-wide administration                     |
| `admin`          | Aegis-side administration                        |
| `billing_aegis`  | Platform billing operations                      |
| `technicien`     | Technical support operations                     |
| `support`        | Support and customer assistance                  |
| `owner`          | Customer organization owner                      |
| `billing_client` | Legacy; no billing API access and not assignable |
| `operateur`      | Customer technical operator                      |
| `viewer`         | Read-only customer access                        |

## Security Rules

- Keep access tokens in memory in the frontend.
- Email changes do not ask for the current password: protect active sessions accordingly.
- Event-stream clients may pass the JWT as a `token` query parameter; this works on every JWT route but can leak into logs. Prefer the `Authorization` header elsewhere.
- Gateway scopes are not the whole policy: the Brain adds role and tenant checks. See [endpoints](./endpoints.md) for effective access.
- Do not expose refresh tokens to JavaScript.
- Treat deployment tokens and agent secrets as machine credentials, not user credentials.
- Rotate or revoke the company deployment token if it is copied to an unsafe location.
