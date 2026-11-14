import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const home = join(root, "_tmp-baks", "live-config-home");
mkdirSync(home, { recursive: true });
process.env.DSH_HOME = home;
const cfg = join(home, "neko-armor-config.json");

writeFileSync(cfg, JSON.stringify({ callName: "甲甲", selfName: "乙乙", armorMode: "on" }), "utf8");

const mod = await import(new URL("../Professional Edition/index.js", import.meta.url));
const sections = [];
const ctx = {
  effect(fn) {
    try {
      fn();
    } catch {}
    return () => {};
  },
  tools: { register() {} },
  on() {
    return () => {};
  },
  get() {
    return undefined;
  },
  inject() {},
  systemPrompt: {
    section(def) {
      sections.push(def);
      return () => {};
    },
  },
};
mod.apply(ctx, {});

await new Promise((r) => setTimeout(r, 2500));

const first = sections[0].text();
writeFileSync(cfg, JSON.stringify({ callName: "丙丙", selfName: "丁丁", armorMode: "on" }), "utf8");
const second = sections[0].text();

const ok = first.includes("甲甲") && second.includes("丙丙") && !second.includes("甲甲");
console.log("first has 甲甲:", first.includes("甲甲"));
console.log("second has 丙丙:", second.includes("丙丙"));
console.log("second lost 甲甲:", !second.includes("甲甲"));
console.log("prompt bytes:", Buffer.byteLength(second, "utf8"));
process.exit(ok ? 0 : 1);
