import React from "react";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import Layout from "@theme/Layout";

export default function Home(): React.JSX.Element {
  return (
    <Layout
      title={translate({ id: "homepage.meta.title", message: "Documentation" })}
      description={translate({
        id: "homepage.meta.description",
        message:
          "Install the agent, understand the architecture and explore the Aegis AI API.",
      })}
    >
      <main className="docs-home">
        <header className="docs-home-hero">
          <span className="docs-label">
            <Translate id="homepage.label">Documentation</Translate>
          </span>
          <h1>
            <Translate id="homepage.title">Understand Aegis.</Translate>{" "}
            <span>
              <Translate id="homepage.accent">Put it to work.</Translate>
            </span>
          </h1>
          <p>
            <Translate id="homepage.intro">
              From the first agent to the analysis results: the guides,
              technical choices and limitations you need to use Aegis.
            </Translate>
          </p>
          <Link
            className="button button--primary"
            to="/docs/Overview/introduction"
          >
            <Translate id="homepage.overview">
              Start with the overview
            </Translate>{" "}
            →
          </Link>
        </header>

        <section className="docs-home-section" aria-labelledby="docs-start">
          <div className="docs-section-head">
            <h2 id="docs-start">
              <Translate id="homepage.paths.title">
                Find your starting point.
              </Translate>
            </h2>
            <p>
              <Translate id="homepage.paths.intro">
                Connect your environment, understand the platform or integrate
                its API.
              </Translate>
            </p>
          </div>
          <div className="docs-paths">
            <Link to="/docs/Agent/install-infrastructure">
              <h3>
                <Translate id="homepage.install.title">
                  Install the agent
                </Translate>
              </h3>
              <p>
                <Translate id="homepage.install.body">
                  Prerequisites, deployment token, installation methods and
                  permissions to review.
                </Translate>
              </p>
              <span>
                <Translate id="homepage.open.guide">Open the guide</Translate> →
              </span>
            </Link>
            <Link to="/docs/Overview/system-architecture">
              <h3>
                <Translate id="homepage.architecture.title">
                  Understand the architecture
                </Translate>
              </h3>
              <p>
                <Translate id="homepage.architecture.body">
                  Follow the topology from your infrastructure to the isolated
                  analysis environment.
                </Translate>
              </p>
              <span>
                <Translate id="homepage.open.architecture">
                  Explore the components
                </Translate>{" "}
                →
              </span>
            </Link>
            <Link to="/docs/Swagger-API/aegis-ai-gateway-api">
              <h3>
                <Translate id="homepage.api.title">API reference</Translate>
              </h3>
              <p>
                <Translate id="homepage.api.body">
                  Authentication, requests, responses and events exposed by the
                  API Gateway.
                </Translate>
              </p>
              <span>
                <Translate id="homepage.open.api">Read the reference</Translate>{" "}
                →
              </span>
            </Link>
          </div>
        </section>

        <section className="docs-home-status">
          <span className="docs-label">
            <Translate id="homepage.status.label">Project status</Translate>
          </span>
          <h2>
            <Translate id="homepage.status.title">
              A product in development. Clear boundaries.
            </Translate>
          </h2>
          <p>
            <Translate id="homepage.status.body">
              Aegis AI is an Epitech student project. Check what is implemented,
              what is still in progress and the deployment conditions before
              starting a pilot.
            </Translate>
          </p>
          <Link to="/docs/Overview/project-status">
            <Translate id="homepage.status.link">
              What is available today
            </Translate>{" "}
            →
          </Link>
        </section>
      </main>
    </Layout>
  );
}
