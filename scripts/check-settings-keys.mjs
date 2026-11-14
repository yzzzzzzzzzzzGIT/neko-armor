import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = readFileSync(root + "Professional Edition/client.js", "utf8");

function block(name, nextMark) {
  const start = src.indexOf(name);
  const end = src.indexOf(nextMark, start);
  return src.slice(start, end);
}

const zh = block("zh: {", "en: {");
const en = block("en: {", "\n        };\n\n        var SECTIONS");

const keysOf = (blockText) => new Set([...blockText.matchAll(/^\s{12}([A-Za-z][A-Za-z0-9]*):/gm)].map((m) => m[1]));

const zhKeys = keysOf(zh);
const enKeys = keysOf(en);

const sectionsText = block("var SECTIONS = [", "var INPUT_STYLE");
const fieldKeys = [...sectionsText.matchAll(/key:\s*"([A-Za-z0-9]+)"/g)].map((m) => m[1]);
const sectionTitles = [...sectionsText.matchAll(/title:\s*"([A-Za-z0-9]+)"/g)].map((m) => m[1]);

const needed = new Set(["title", "description", "save", "saving", "saved", "loadFailed", "saveFailed", "loading", "reset", "on", "off"]);
for (const k of sectionTitles) needed.add(k);
for (const k of fieldKeys) { needed.add(k); needed.add(k + "Hint"); }

const missingZh = [...needed].filter((k) => !zhKeys.has(k));
const missingEn = [...needed].filter((k) => !enKeys.has(k));
const orphanedZh = [...zhKeys].filter((k) => !needed.has(k));
const orphanedEn = [...enKeys].filter((k) => !needed.has(k));

console.log("fields:", fieldKeys.length, "sections:", sectionTitles.length);
console.log("missing zh:", missingZh);
console.log("missing en:", missingEn);
console.log("unused zh:", orphanedZh);
console.log("unused en:", orphanedEn);
console.log("duplicate fields:", fieldKeys.filter((k, i) => fieldKeys.indexOf(k) !== i));

const ok = !missingZh.length && !missingEn.length && !orphanedZh.length && !orphanedEn.length;
process.exit(ok ? 0 : 1);
