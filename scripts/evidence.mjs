import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  readdirSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const config = JSON.parse(read("zfb.config.json")).wind;
const { safelist, ...base } = config;
function compile(source, wind, invalid = false) {
  const cwd = mkdtempSync(".zfb-fixture-");
  try {
    mkdirSync(cwd + "/pages");
    write(cwd + "/zfb.config.json", JSON.stringify({ wind }));
    write(cwd + "/pages/index.tsx", source);
    const result = spawnSync(resolve("node_modules/.bin/zfb"), ["build"], {
      cwd,
      encoding: "utf8",
      env: { ...process.env, NO_COLOR: "1" },
    });
    const log = result.stdout + result.stderr;
    if (invalid) {
      assert(result.status && log.includes("bg-unknown"), log);
      return log
        .split("\n")
        .filter((s) => s.includes("bg-unknown"))
        .join("\n")
        .replaceAll(resolve(cwd), "fixture");
    }
    assert.equal(result.status, 0, log);
    const assets = cwd + "/dist/assets/";
    return read(
      assets + readdirSync(assets).find((n) => n.endsWith(".css")),
      "utf8",
    );
  } finally {
    rmSync(cwd, { recursive: true });
  }
}
const evidence = {};
for (const name of [
  "Grid",
  "Colors",
  "Space",
  "Type",
  "Flex",
  "Cards",
  "States",
  "Dark",
  "Tokens",
  "Candidates",
]) {
  const source = read("components/" + name + ".tsx", "utf8");
  const wind = name === "Candidates" ? config : base;
  const css = compile(source, wind);
  const rules = css.slice(css.indexOf("\n.") + 1).trim();
  assert(rules.startsWith("."), css);
  evidence[name] = { source, rules };
}
const alternate = structuredClone(base);
Object.assign(alternate.tokens.colors, { paper: "#ffebcf", ink: "#793514" });
alternate.tokens.radii.tile = "1.5rem";
const altCss = compile(evidence.Tokens.source, alternate);
const noList = compile(evidence.Candidates.source, base);
assert(
  !noList.includes(".bg-sun") && evidence.Candidates.rules.includes(".bg-sun"),
);
const diagnostic = compile(
  'export default function Bad(){return <div class="bg-unknown">test</div>}',
  base,
  true,
);
write(
  "components/evidence.ts",
  "export const data = " +
    JSON.stringify(
      { evidence, config, alternate, altCss, diagnostic },
      null,
      2,
    ) +
    ";\n",
);
assert.match(diagnostic, /ZW006/);
console.log("10 examples, alternate tokens, safelist differential and expected ZW006 verified");
