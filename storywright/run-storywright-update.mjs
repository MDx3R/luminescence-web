import { spawn } from "node:child_process";
import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const filters = process.argv.slice(2);

if (filters.length === 0) {
  console.error("usage: node storywright/run-storywright-update.mjs <glob>...");
  process.exit(1);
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

const stories = filters.flatMap(matches);
if (stories.length === 0) {
  console.error("no stories matched");
  process.exit(1);
}

const tmp = path.join(root, ".storywright/tmp");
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

const stabilizeOptions = {
\tfreezeTime: '${freezeTime}',
\tseed: 1,
\tdisableAnimations: true,
};

test.describe.parallel('visual regression testing', () => {
\tif (Object.keys(targetList.entries).length === 0) {
\t\ttest('no stories to test', () => {
\t\t\texpect(true).toBeTruthy();
\t\t});
\t}

\tfor (const story of Object.values(targetList.entries)) {
\t\ttest(\`\${story.title}: \${story.name}\`, async ({ page }, testInfo) => {
\t\t\tawait initPage(page, stabilizeOptions);

\t\t\tawait page.goto(\`/iframe.html?id=\${story.id}\`, {
\t\t\t\twaitUntil: 'domcontentloaded',
\t\t\t});

\t\t\tawait stabilizePage(page, stabilizeOptions);
\t\t\tconst clip = await computeStoryClip(page);

\t\t\tawait expect(page).toHaveScreenshot(
\t\t\t\t[story.title, \`\${story.id}.png\`],
\t\t\t\t{
\t\t\t\t\tanimations: 'disabled',
\t\t\t\t\tfullPage: false,
\t\t\t\t\tclip,
\t\t\t\t\tthreshold: 0,
\t\t\t\t\tmaxDiffPixelRatio: 0,
\t\t\t\t},
\t\t\t);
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

const configPath = path.join(tmp, "playwright.config.ts");
writeFileSync(
  configPath,
  `import { defineConfig } from '@playwright/test';

export default defineConfig({
\ttestDir: '${tmp.replaceAll("\\", "/")}',
\ttestMatch: 'storywright-0.spec.ts',
\tsnapshotDir: '${path.join(tmp, "snapshots").replaceAll("\\", "/")}',
\tsnapshotPathTemplate: '{snapshotDir}/{arg}-{projectName}{ext}',
\ttimeout: 30000,
\tupdateSnapshots: 'all',
\texpect: {
\t\ttoHaveScreenshot: {
\t\t\tmaxDiffPixelRatio: 0,
\t\t\tthreshold: 0,
\t\t},
\t\ttimeout: 10000,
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
\t\t\t\tviewport: { width: 1280, height: 720 },
\t\t\t\tdeviceScaleFactor: 1,
\t\t\t},
\t\t},
\t],
});
`,
);

cpSync(path.join(root, ".storywright/baselines"), path.join(tmp, "snapshots"), {
  recursive: true,
});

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
for (let attempt = 0; attempt < 20; attempt++) {
  try {
    const probe = await fetch("http://127.0.0.1:6007/index.html");
    if (probe.ok) break;
  } catch {
    await new Promise((r) => setTimeout(r, 250));
  }
}

const playwrightCli = path.join(root, "node_modules/@playwright/test/cli.js");
const status = await new Promise((resolve) => {
  const run = spawn(
    process.execPath,
    [playwrightCli, "test", "--config", configPath, "--update-snapshots"],
    { cwd: root, stdio: "inherit" },
  );
  run.on("close", (code) => resolve(code ?? 1));
});

server.close();

if (status !== 0) {
  process.exit(status);
}

cpSync(path.join(tmp, "snapshots"), path.join(root, ".storywright/baselines"), {
  recursive: true,
});
console.log(`updated ${stories.length} baseline(s)`);