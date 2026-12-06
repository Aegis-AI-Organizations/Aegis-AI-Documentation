// @vitest-environment node
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";
import { localizeOpenApi } from "./localize-openapi.mjs";

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(directory, entry.name))
      : [join(directory, entry.name)],
  );
}

describe("documentation coverage", () => {
  it("translates the installed API explorer interface into French", () => {
    const ids = readFileSync(
      "node_modules/docusaurus-theme-openapi-docs/src/theme/translationIds.ts",
      "utf8",
    );
    const messages = JSON.parse(readFileSync("i18n/fr/code.json", "utf8"));
    for (const [, id] of ids.matchAll(/"(theme\.openapi\.[^"]+)"/g)) {
      expect(messages[id]?.message, id).toBeTruthy();
    }
  });
  it("uses localized doc labels rather than freezing English API labels", async () => {
    const { default: items } = await import("../docs/Swagger-API/sidebar");
    function check(entries: any[]) {
      for (const item of entries) {
        if (
          item.type === "doc" &&
          item.id !== "Swagger-API/aegis-ai-gateway-api"
        ) {
          expect(item.label, item.id).toBeUndefined();
        }
        if (item.items) check(item.items);
      }
    }
    check(items);
  });
  it("provides a distinct French version of every English guide", () => {
    const english = files("docs").filter((path) => path.endsWith(".md"));
    expect(english.length).toBeGreaterThanOrEqual(57);
    for (const path of english) {
      const french = path.replace(
        /^docs\//,
        "i18n/fr/docusaurus-plugin-content-docs/current/",
      );
      expect(existsSync(french), path).toBe(true);
      expect(readFileSync(french, "utf8"), path).not.toBe(
        readFileSync(path, "utf8"),
      );
    }
  });

  it("gives every API operation a stable, unique ID before translation", () => {
    const api = yaml.load(readFileSync("openapi.yaml", "utf8")) as any;
    const ids = new Set<string>();
    for (const [path, item] of Object.entries(api.paths) as [string, any][]) {
      for (const method of [
        "get",
        "post",
        "put",
        "patch",
        "delete",
        "head",
        "options",
      ]) {
        if (!item[method]) continue;
        const id = item[method].operationId;
        expect(id, `${method.toUpperCase()} ${path}`).toBeTypeOf("string");
        expect(id, `${method.toUpperCase()} ${path}`).toMatch(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        );
        expect(ids.has(id), id).toBe(false);
        ids.add(id);
      }
    }
  });

  it("generates every API operation in both languages with the same route", () => {
    const english = yaml.load(readFileSync("openapi.yaml", "utf8")) as any;
    const french = localizeOpenApi(
      english,
      JSON.parse(readFileSync("openapi.fr.json", "utf8")),
    );
    for (const [locale, directory, api] of [
      ["en", "docs/Swagger-API", english],
      [
        "fr",
        "i18n/fr/docusaurus-plugin-content-docs/current/Swagger-API",
        french,
      ],
    ] as const) {
      for (const [path, item] of Object.entries(api.paths) as [string, any][]) {
        for (const method of [
          "get",
          "post",
          "put",
          "patch",
          "delete",
          "head",
          "options",
        ]) {
          if (!item[method]) continue;
          const operation = item[method];
          const filename = `${directory}/${operation.operationId}.api.mdx`;
          expect(existsSync(filename), `${locale} ${method} ${path}`).toBe(
            true,
          );
          const mdx = readFileSync(filename, "utf8");
          const frontMatter = yaml.load(
            mdx.match(/^---\n([\s\S]*?)\n---/)![1],
          ) as any;
          expect(frontMatter.title).toBe(operation.summary);
          expect(mdx).toContain(`path={"${path}"}`);
          expect(frontMatter.info_path).toBe(
            "docs/Swagger-API/aegis-ai-gateway-api",
          );
          const renderedApi = JSON.parse(
            inflateSync(Buffer.from(frontMatter.api, "base64")).toString(),
          );
          expect(renderedApi.method).toBe(method);
          expect(renderedApi.path).toBe(path);
          expect(renderedApi.servers).toEqual(
            operation.servers ?? item.servers ?? api.servers,
          );
          expect(renderedApi.security).toEqual(
            operation.security ?? api.security,
          );
        }
      }
    }
  });
});
