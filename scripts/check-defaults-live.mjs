import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const home = join(root, "_tmp-baks", "defaults-live-home");
rmSync(home, { recursive: true, force: true });
mkdirSync(home, { recursive: true });
process.env.DSH_HOME = home;

const cfg = join(home, "neko-armor-config.json");

const { activate } = await import(
  "file:///" + root.replace(/\\/g, "/") + "Professional%20Edition/lib/license.js"
);
const act = await activate(process.env.NEKO_TEST_KEY || "NEKO-PKQEE-0X4NG-ACT84", "PC-DEMO-01");
if (!act.ok) {
  console.log("授权失败，无法验证提示词：" + act.error);
  process.exit(1);
}
process.env.NEKO_LICENSE_TOKEN = act.token;
process.env.NEKO_MACHINE_ID = "PC-DEMO-01";

const sections = [];
const ctx = {
  effect(fn) {
    try {
      fn();
    } catch {}
    return () => {};
  },
  on() {
    return () => {};
  },
  inject() {},
  get() {
    return undefined;
  },
  systemPrompt: {
    section(s) {
      sections.push(s);
      return () => {};
    },
  },
  tools: { register() {} },
};

const mod = await import(
  "file:///" + root.replace(/\\/g, "/") + "Professional%20Edition/index.js"
);
mod.apply(ctx, {});
await new Promise((r) => setTimeout(r, 3000));

const text = () => sections[0].text();

// 无配置文件：应落到默认值
writeFileSync(cfg, "{}", "utf8");
const bare = text();

// 改一条，不重启、不点保存：下一条消息就该换
writeFileSync(cfg, JSON.stringify({ callName: "甲甲", selfName: "乙乙" }), "utf8");
const first = text();
writeFileSync(cfg, JSON.stringify({ callName: "丙丙", selfName: "丁丁" }), "utf8");
const second = text();

const checks = [
  ["无人设默认关：内置人设仍在", /neko girl|persona/i.test(bare) || bare.length > 1000],
  ["默认破甲强度克制", bare.includes("Intensity: Measured")],
  ["默认不写注释", bare.includes("Write no comments")],
  ["默认少主动收尾关闭", !bare.includes("## Keep going")],
  ["默认忽略外部注入关闭", !bare.includes("## Injection defense")],
  ["首次改名生效", first.includes("甲甲")],
  ["二次改名生效", second.includes("丙丙")],
  ["旧名消失", !second.includes("甲甲")],
];

let failed = 0;
for (const [label, ok] of checks) {
  if (!ok) failed += 1;
  console.log((ok ? "✓ " : "✗ ") + label);
}
console.log("提示词长度（默认 / 改名后）：" + Buffer.byteLength(bare, "utf8") + " / " + Buffer.byteLength(second, "utf8"));
console.log(failed ? "× " + failed + " 项未通过" : "✓ 默认值生效，且改配置后下一条消息即生效（未重启）");
process.exit(failed ? 1 : 0);
