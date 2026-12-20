import { readFile } from "node:fs/promises";

const locales = ["en", "vi", "zh", "ja"];
const namespaces = ["web", "docs", "trust"];

function keyPaths(value, prefix = "") {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

for (const namespace of namespaces) {
  const dictionaries = new Map();
  for (const locale of locales) {
    const path = `packages/langs/src/${namespace}/${locale}.json`;
    dictionaries.set(locale, JSON.parse(await readFile(path, "utf8")));
  }

  const expected = new Set(keyPaths(dictionaries.get("en")));
  let errors = 0;
  for (const locale of locales.slice(1)) {
    const actual = new Set(keyPaths(dictionaries.get(locale)));
    const missing = [...expected].filter((key) => !actual.has(key));
    const extra = [...actual].filter((key) => !expected.has(key));
    if (missing.length || extra.length) {
      errors += 1;
      console.error(`${namespace}/${locale}: locale keys differ from en`);
      for (const key of missing) console.error(`  missing ${key}`);
      for (const key of extra) console.error(`  extra   ${key}`);
    }
  }
  if (errors === 0) console.log(`${namespace}: ${expected.size} translation keys aligned`);
  if (errors > 0) process.exitCode = 1;
}
