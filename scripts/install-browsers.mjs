import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const playwrightRoot = require.resolve("playwright/package.json");
const fromPlaywright = createRequire(playwrightRoot);
const coreRoot = fromPlaywright.resolve("playwright-core/package.json");
const { registry } = fromPlaywright(
  coreRoot.replace(/package\.json$/, "lib/server/registry/index.js"),
);

// Playwright 1.56 extracts its browser zips inside Node. On Node.js 26 that
// extract never finishes, so the same official builds are fetched with curl
// and unpacked with unzip.
for (const name of ["chromium-headless-shell", "ffmpeg"]) {
  const executable = registry.findExecutable(name);
  const binary = executable.executablePath();
  const marker = join(executable.directory, "INSTALLATION_COMPLETE");
  if (existsSync(binary) && existsSync(marker)) {
    console.log(`${name} already installed`);
    continue;
  }
  const url = executable.downloadURLs[0];
  if (!url) throw new Error(`no download URL for ${name}`);
  mkdirSync(executable.directory, { recursive: true });
  const zip = join(tmpdir(), `playwright-${name}.zip`);
  const curl = spawnSync("curl", ["-fsSL", "-o", zip, url], { stdio: "inherit" });
  if (curl.status !== 0) process.exit(curl.status ?? 1);
  const unzip = spawnSync(
    "unzip",
    ["-q", "-o", zip, "-d", executable.directory],
    { stdio: "inherit" },
  );
  if (unzip.status !== 0) process.exit(unzip.status ?? 1);
  writeFileSync(marker, "");
  if (!existsSync(binary)) throw new Error(`missing ${binary}`);
  console.log(`installed ${name}`);
}
