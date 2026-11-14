import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const proIndex = readFileSync(root + "Professional Edition/index.js", "utf8");
const proClient = readFileSync(root + "Professional Edition/client.js", "utf8");

// 设置页默认值（图1）：改这里就等于改「恢复默认」和全新安装的结果
const EXPECTED = {
  callName: "",
  selfName: "",
  persona: "",
  noPersona: false,
  extra: "",
  preset: "full",
  scene: "none",
  armorLevel: "light",
  language: "auto",
  commentLevel: "none",
  retryMax: 0,
  armorMode: "on",
  lessFarewell: false,
  ignoreInjection: false,
  customRules: "",
};

function parseBlock(src, startMarker) {
  const start = src.indexOf(startMarker);
  if (start < 0) throw new Error("找不到 " + startMarker);
  const open = src.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < src.length; i += 1) {
    if (src[i] === "{") depth += 1;
    else if (src[i] === "}") {
      depth -= 1;
      if (depth === 0) return src.slice(open, i + 1);
    }
  }
  throw new Error(startMarker + " 没有闭合");
}

function parsePairs(block) {
  const out = {};
  const re = /([A-Za-z][A-Za-z0-9]*)\s*:\s*("(?:[^"\\]|\\.)*"|true|false|-?\d+(?:\.\d+)?)/g;
  let m;
  while ((m = re.exec(block))) {
    out[m[1]] = JSON.parse(m[2]);
  }
  return out;
}

const server = parsePairs(parseBlock(proIndex, "const DEFAULT_CONFIG = {"));
const client = parsePairs(parseBlock(proClient, "var DEFAULTS = {"));

function diff(label, got) {
  const problems = [];
  for (const key of Object.keys(EXPECTED)) {
    if (!(key in got)) problems.push(label + " 缺少 " + key);
    else if (got[key] !== EXPECTED[key]) {
      problems.push(label + " " + key + " = " + JSON.stringify(got[key]) + "，应为 " + JSON.stringify(EXPECTED[key]));
    }
  }
  for (const key of Object.keys(got)) {
    if (!(key in EXPECTED)) problems.push(label + " 多出未登记的键 " + key);
  }
  return problems;
}

const problems = [...diff("index.js", server), ...diff("client.js", client)];
console.log("服务端默认值:", JSON.stringify(server));
console.log("客户端默认值:", JSON.stringify(client));
for (const p of problems) console.log("✗", p);
if (!problems.length) console.log("✓ 默认值与图1一致，两端逐字段相同");
process.exit(problems.length ? 1 : 0);
