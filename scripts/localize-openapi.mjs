export function localizeOpenApi(source, translations) {
  const localized = structuredClone(source);
  for (const tag of localized.tags ?? []) {
    tag["x-displayName"] ??= tag.name;
  }
  function visit(node, path = "") {
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (["example", "value", "default", "enum"].includes(key)) continue;
      if (path === "/info" && key === "title") continue;
      if (
        ["summary", "description", "title", "x-displayName"].includes(key) &&
        typeof value === "string"
      ) {
        const text = value.trim();
        if (!text) continue;
        if (
          !Object.hasOwn(translations, text) ||
          typeof translations[text] !== "string" ||
          !translations[text].trim()
        ) {
          throw new Error(
            `Missing French translation at ${path}/${key}: ${text}`,
          );
        }
        node[key] = translations[text];
      } else {
        visit(value, `${path}/${key}`);
      }
    }
  }
  visit(localized);
  return localized;
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const source = yaml.load(
    readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8"),
  );
  const translations = JSON.parse(
    readFileSync(new URL("../openapi.fr.json", import.meta.url), "utf8"),
  );
  writeFileSync(
    new URL("../openapi.fr.generated.json", import.meta.url),
    `${JSON.stringify(localizeOpenApi(source, translations), null, 2)}\n`,
  );
}
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import yaml from "js-yaml";
