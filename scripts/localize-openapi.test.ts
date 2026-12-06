// @vitest-environment node
import { describe, expect, it } from "vitest";
import { localizeOpenApi } from "./localize-openapi.mjs";

describe("localized OpenAPI", () => {
  const source = {
    info: { title: "Aegis AI Gateway API", description: "API overview" },
    tags: [{ name: "Authentication", description: "Session management" }],
    paths: {
      "/api/auth/login": {
        post: {
          operationId: "authenticate-and-establish-a-session",
          summary: "Sign in",
          requestBody: {
            description: "Login credentials",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    description: { type: "string", description: "User text" },
                  },
                },
                example: { description: "Literal data", role: "owner" },
              },
            },
          },
          responses: { "200": { description: "Signed in" } },
        },
      },
    },
  };
  const translations = {
    Authentication: "Authentification",
    "API overview": "Présentation de l’API",
    "Session management": "Gestion des sessions",
    "Sign in": "Se connecter",
    "Login credentials": "Identifiants de connexion",
    "User text": "Texte utilisateur",
    "Signed in": "Session ouverte",
  };

  it("translates prose without changing contracts, IDs or example data", () => {
    const localized = localizeOpenApi(source, translations);
    expect(localized.info.title).toBe(source.info.title);
    expect(localized.tags[0].name).toBe("Authentication");
    expect(localized.tags[0]["x-displayName"]).toBe("Authentification");
    const operation = localized.paths["/api/auth/login"].post;
    expect(operation.operationId).toBe("authenticate-and-establish-a-session");
    expect(operation.summary).toBe("Se connecter");
    expect(operation.responses["200"].description).toBe("Session ouverte");
    const json = operation.requestBody.content["application/json"];
    expect(json.schema.properties.description.description).toBe(
      "Texte utilisateur",
    );
    expect(json.example).toEqual({
      description: "Literal data",
      role: "owner",
    });
    expect(source.paths["/api/auth/login"].post.summary).toBe("Sign in");
  });

  it("rejects incomplete translations instead of publishing English fallback", () => {
    expect(() => localizeOpenApi(source, {})).toThrow(/API overview/);
  });
});
