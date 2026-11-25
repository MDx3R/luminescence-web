import { spawnSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const tmp = path.join(root, ".storywright/tmp");
cpSync(
  path.join(root, "storywright/compute-clip.mjs"),
  path.join(tmp, "compute-clip.mjs"),
);
cpSync(
  path.join(
    root,
    "node_modules/@storywright/cli/dist/playwright/stabilize.js",
  ),
  path.join(tmp, "stabilize.js"),
);

for (const spec of readdirSync(tmp).filter((f) => f.endsWith(".spec.ts"))) {
  const specPath = path.join(tmp, spec);
  let source = readFileSync(specPath, "utf8");
  source = source
    .replace(
      "@storywright/cli/playwright/stabilize",
      "./stabilize.js",
    )
    .replace("../../storywright/compute-clip.mjs", "./compute-clip.mjs");
  writeFileSync(specPath, source);
}
const configPath = path.join(tmp, "playwright.config.ts");
let config = readFileSync(configPath, "utf8");
config = config.replace(
  /reporter:\s*\[[\s\S]*?\],\s*\n\s*use:/u,
  "reporter: [['list']],\n\tuse:",
);
writeFileSync(configPath, config);

cpSync(
  path.join(root, ".storywright/baselines"),
  path.join(tmp, "snapshots"),
  { recursive: true },
);

const sirvPkg = path.join(
  root,
  "node_modules/.pnpm/sirv@3.0.2/node_modules/sirv/build.mjs",
);
const { default: sirv } = await import(pathToFileURL(sirvPkg).href);
const handler = sirv(path.join(root, "storybook-static"), {
  single: false,
  dev: false,
});
const server = createServer(handler);
await new Promise((resolve, reject) => {
  server.on("error", reject);
  server.listen(6007, resolve);
});

const playwrightCli = path.join(root, "node_modules/@playwright/test/cli.js");
const run = spawnSync(
  process.execPath,
  [playwrightCli, "test", "--config", configPath, "--reporter=line"],
  { cwd: root, stdio: "inherit" },
);

server.close();
process.exit(run.status ?? 1);