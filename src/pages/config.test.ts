// @vitest-environment node
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import config from "../../docusaurus.config";

describe("documentation publication", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("uses remote service sources for normal builds", () => {
    const remotePlugins = config.plugins?.filter(
      (plugin) =>
        Array.isArray(plugin) &&
        plugin[0] === "docusaurus-plugin-remote-content",
    );
    expect(remotePlugins?.length).toBeGreaterThan(0);
    for (const plugin of remotePlugins ?? []) {
      expect(plugin).not.toMatchObject([
        expect.anything(),
        { noRuntimeDownloads: true },
      ]);
      expect(plugin).toMatchObject([
        expect.anything(),
        { performCleanup: false },
      ]);
    }
  });

  it("preserves reviewed service snapshots for local content previews", async () => {
    vi.stubEnv("DOCS_USE_COMMITTED_CONTENT", "true");
    const { default: localConfig } = await import("../../docusaurus.config");
    const remotePlugins = localConfig.plugins?.filter(
      (plugin) =>
        Array.isArray(plugin) &&
        plugin[0] === "docusaurus-plugin-remote-content",
    );
    expect(remotePlugins?.length).toBeGreaterThan(0);
    for (const plugin of remotePlugins ?? []) {
      expect(plugin).toMatchObject([
        "docusaurus-plugin-remote-content",
        { noRuntimeDownloads: true, performCleanup: false },
      ]);
    }
    expect(JSON.stringify(localConfig.plugins?.[0])).toBe(
      JSON.stringify(config.plugins?.[0]),
    );
  });

  it("serves the custom domain at its root", () => {
    expect(config.url).toBe("https://docs.aegis-ai.fr");
    expect(config.baseUrl).toBe("/");
    expect(config.i18n?.locales).toEqual(["en", "fr"]);
  });

  it("generates French API pages separately without changing API doc IDs", () => {
    expect(config.plugins).toEqual(
      expect.arrayContaining([
        expect.arrayContaining([
          "docusaurus-plugin-openapi-docs",
          expect.objectContaining({
            config: expect.objectContaining({
              aegisFr: expect.objectContaining({
                specPath: "openapi.fr.generated.json",
                outputDir:
                  "i18n/fr/docusaurus-plugin-content-docs/current/Swagger-API",
              }),
            }),
          }),
        ]),
      ]),
    );
  });

  it("takes the generic Documentation navigation link to the homepage", () => {
    expect(config.themeConfig?.navbar).toMatchObject({
      items: expect.arrayContaining([
        expect.objectContaining({ label: "Documentation", to: "/" }),
      ]),
    });
  });

  it("provides a French translation for every homepage message", () => {
    const source = readFileSync(
      new URL("./index.tsx", import.meta.url),
      "utf8",
    );
    const translations = JSON.parse(
      readFileSync(new URL("../../i18n/fr/code.json", import.meta.url), "utf8"),
    );
    const ids = [...source.matchAll(/id[:=]\s*"(homepage\.[^"]+)"/g)];
    expect(ids.length).toBeGreaterThan(15);
    for (const [, id] of ids) {
      expect(translations[id]?.message, id).toBeTruthy();
    }
  });
});
