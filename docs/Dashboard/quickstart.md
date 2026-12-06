# Dashboard Quickstart

## Local Development

```bash
npm install
npm run dev
```

The Vite dev server has **no API proxy**. Plain `npm run dev` calls `/api` on the frontend origin unless an external proxy exists. For standalone development, set the Gateway URL explicitly:

```bash
VITE_API_URL=http://localhost:8080/api npm run dev
```

The Gateway must then allow credentialed CORS and the refresh cookie must work across the two origins.

Runtime configuration precedence is `window.__RUNTIME_CONFIG__` (`API_GATEWAY_URL`, `DOCS_BASE_URL`), then `VITE_API_URL` and `VITE_DOCS_URL`, then the defaults (`/api` and the public documentation URL).

Set the documentation URL when testing links against a local Docusaurus instance:

```bash
VITE_DOCS_URL=http://localhost:3002 npm run dev
```

## Production Build

```bash
npm run build
```

The build runs Panda CSS code generation, TypeScript compilation and Vite bundling.

## Agent Onboarding from the Dashboard

1. Activate the owner account, or rotate the deployment token from **Agents** (owner controls).
2. Copy the `ag_...` deployment token immediately: it is displayed once.
3. Open the security dashboard.
4. If no agent is configured, click **Deploy first agent** to open the infrastructure installation guide.
5. Start the agent, then reload the page to see `Agents deployed`, `Active` and `Last seen` update: the summary loads when the page mounts.
