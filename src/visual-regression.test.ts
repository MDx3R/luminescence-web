import { spawnSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vitest";

describe("owned visual regression", () => {
  it("matches storywright baselines for system-owned components", () => {
    const script = path.resolve(
      process.cwd(),
      "storywright/run-owned-visual.mjs",
    );
    const run = spawnSync(process.execPath, [script], {
      cwd: process.cwd(),
      stdio: "pipe",
      encoding: "utf8",
      env: { ...process.env, FORCE_COLOR: "0" },
    });
    if (run.status !== 0) {
      throw new Error(
        [run.stdout, run.stderr].filter(Boolean).join("\n") ||
          `storywright exited ${run.status}`,
      );
    }
    expect(run.status).toBe(0);
  }, 300_000);
});