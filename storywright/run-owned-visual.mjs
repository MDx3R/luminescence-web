import { spawn, spawnSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { baselineRel } from "./baseline-path.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULT_FILTERS = [
  "components-icon--logo",
  "components-icon--blob",
  "components-ui-statusindicator--*",
  "components-ui-ringspinner--*",
  "features-agents-agentmarkwithname--*",
  "features-chats-agentpicker--*",
  "features-home-homecomposer--*",
];

const args = process.argv.slice(2);
const update = args.includes("--update");
const filters = args.filter((arg) => arg !== "--update");

if (!existsSync(path.join(root, "storybook-static/index.json"))) {
  const build = spawnSync("corepack", ["pnpm", "storybook:build"], {
    cwd: root,
    stdio: "inherit",
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const index = JSON.parse(
  readFileSync(path.join(root, "storybook-static/index.json"), "utf8"),
);

/** @param {string} pattern */
const matches = (pattern) => {
  const re = new RegExp(
    "^" +
      pattern
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/\?/g, ".") +
      "$",
    "i",
  );
  return Object.values(index.entries).filter((s) => re.test(s.id));
};

const patterns = filters.length > 0 ? filters : DEFAULT_FILTERS;
const stories = patterns.flatMap(matches);
if (stories.length === 0) {
  console.error("no stories matched", patterns);
  process.exit(1);
}

const baselineById = Object.fromEntries(
  stories.map((story) => [
    story.id,
    baselineRel(story).split("/").filter(Boolean),
  ]),
);

const tmp = path.join(root, ".storywright/tmp");
mkdirSync(tmp, { recursive: true });
const targetPath = path.join(tmp, "target-stories-0.json");
writeFileSync(
  targetPath,
  JSON.stringify({
    v: 5,
    entries: Object.fromEntries(stories.map((s) => [s.id, s])),
  }),
);

const config = readFileSync(
  path.join(root, "storywright.config.ts"),
  "utf8",
);
const freezeMatch = config.match(/freezeTime:\s*"([^"]+)"/);
const freezeTime = freezeMatch?.[1] ?? "2026-10-25T14:10:00+03:00";

const spec = `import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { initPage, stabilizePage } from './stabilize.js';
import { computeStoryClip } from './compute-clip.mjs';

const targetList = JSON.parse(
\treadFileSync('${targetPath.replaceAll("\\", "/")}', 'utf-8'),
);

const baselineById = ${JSON.stringify(baselineById)} as Record<string, string[]>;

const stabilizeOptions = {
\tfreezeTime: '${freezeTime}',
\tseed: 1,
\tdisableAnimations: true,
};

test.describe.parallel('owned visual regression', () => {
\tfor (const story of Object.values(targetList.entries)) {
\t\ttest(\`\${story.title}: \${story.name}\`, async ({ page }) => {
\t\t\tawait initPage(page, stabilizeOptions);

\t\t\tawait page.goto(\`/iframe.html?id=\${story.id}\`, {
\t\t\t\twaitUntil: 'domcontentloaded',
\t\t\t});

\t\t\tawait stabilizePage(page, stabilizeOptions);
\t\t\tconst clip = await computeStoryClip(page);

\t\t\tawait expect(page).toHaveScreenshot(baselineById[story.id], {
\t\t\t\tanimations: 'disabled',
\t\t\t\tfullPage: false,
\t\t\t\tclip,
\t\t\t\tthreshold: 0,
\t\t\t\tmaxDiffPixelRatio: 0,
\t\t\t});
\t\t});
\t}
});
`;

writeFileSync(path.join(tmp, "storywright-0.spec.ts"), spec);

cpSync(
  path.join(root, "storywright/compute-clip.mjs"),
  path.join(tmp, "compute-clip.mjs"),
);
cpSync(
  path.join(root, "node_modules/@storywright/cli/dist/playwright/stabilize.js"),
  path.join(tmp, "stabilize.js"),
);

const snapshots = path.join(tmp, "snapshots");
mkdirSync(snapshots, { recursive: true });
/** @param {{ title: string; id: string }} story */
const legacyBaselineRel = (story) => `${story.title}/${story.id}-chromium.png`;

for (const story of stories) {
  const rel = baselineRel(story);
  const to = path.join(snapshots, rel);
  const candidates = [
    path.join(root, ".storywright/baselines", rel),
    path.join(root, ".storywright/baselines", legacyBaselineRel(story)),
  ];
  const from = candidates.find((candidate) => existsSync(candidate));
  if (from) {
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

const configPath = path.join(tmp, "playwright.config.ts");
writeFileSync(
  configPath,
  `import { defineConfig } from '@playwright/test';

export default defineConfig({
\ttestDir: '${tmp.replaceAll("\\", "/")}',
\ttestMatch: 'storywright-0.spec.ts',
\tsnapshotDir: '${snapshots.replaceAll("\\", "/")}',
\tsnapshotPathTemplate: '{snapshotDir}/{arg}{ext}',
\ttimeout: 60000,
\t${update ? "updateSnapshots: 'all'," : ""}
\texpect: {
\t\ttoHaveScreenshot: {
\t\t\tmaxDiffPixelRatio: 0,
\t\t\tthreshold: 0,
\t\t},
\t\ttimeout: 15000,
\t},
\tfullyParallel: true,
\tretries: 0,
\tworkers: 1,
\treporter: [['list']],
\tuse: {
\t\tbaseURL: 'http://127.0.0.1:6007',
\t\tnavigationTimeout: 20000,
\t\ttimezoneId: 'Europe/Moscow',
\t\tlocale: 'ru-RU',
\t},
\tprojects: [
\t\t{
\t\t\tname: 'chromium',
\t\t\tuse: {
\t\t\t\tbrowserName: 'chromium',
\t\t\t\tviewport: { width: 320, height: 240 },
\t\t\t\tdeviceScaleFactor: 1,
\t\t\t},
\t\t},
\t],
});
`,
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
  server.listen(6007, "127.0.0.1", resolve);
});
for (let attempt = 0; attempt < 40; attempt++) {
  try {
    const probe = await fetch("http://127.0.0.1:6007/index.html");
    if (probe.ok) break;
  } catch {
    await new Promise((r) => setTimeout(r, 250));
  }
}

const playwrightCli = path.join(root, "node_modules/@playwright/test/cli.js");
const playwrightArgs = [playwrightCli, "test", "--config", configPath];
if (update) playwrightArgs.push("--update-snapshots");

const status = await new Promise((resolve) => {
  const run = spawn(process.execPath, playwrightArgs, {
    cwd: root,
    stdio: "inherit",
  });
  run.on("close", (code) => resolve(code ?? 1));
});

server.close();

if (status !== 0) {
  process.exit(status);
}

if (update) {
  const baselines = path.join(root, ".storywright/baselines");
  for (const story of stories) {
    const rel = baselineRel(story);
    const from = path.join(snapshots, rel);
    if (!existsSync(from)) continue;
    const to = path.join(baselines, rel);
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);

    const legacyDir = path.join(baselines, story.title);
    if (existsSync(legacyDir)) {
      const prefix = `${story.id}`;
      for (const file of readdirSync(legacyDir)) {
        if (file.startsWith(prefix) && file.endsWith(".png")) {
          rmSync(path.join(legacyDir, file), { force: true });
        }
      }
    }
  }
  console.log(`updated ${stories.length} baseline(s)`);
}