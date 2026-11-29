import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const SRC_ROOT = path.resolve(__dirname);

const FORBIDDEN_CLASSES = [
  "text-foreground",
  "text-muted-foreground",
  "text-subtle-foreground",
  "border-border",
  "border-border-strong",
  "bg-background",
  "bg-active",
  "bg-warning",
  "z-popover",
  "z-dialog",
  "z-toast",
  "z-tooltip",
  "text-caption",
  "text-label",
  "shadow-sheet",
  "h-row-h",
  "text-recording",
] as const;

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
      continue;
    }
    if (
      /\.(ts|tsx|css)$/.test(entry.name) &&
      !/\.test\./.test(entry.name) &&
      entry.name !== "globals.css"
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

function findMatches(pattern: RegExp): string[] {
  const hits: string[] = [];
  for (const file of collectSourceFiles(SRC_ROOT)) {
    const rel = path.relative(SRC_ROOT, file).replace(/\\/g, "/");
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      if (pattern.test(line)) {
        hits.push(`${rel}:${index + 1}`);
      }
    });
  }
  return hits;
}

describe("codebase hygiene", () => {
  it("contains no dead non-@theme Tailwind classes", () => {
    const pattern = new RegExp(
      `(?<![a-zA-Z0-9_-])(?:${FORBIDDEN_CLASSES.join("|")})(?![a-zA-Z0-9_-])`
    );
    expect(findMatches(pattern)).toEqual([]);
  });

  it("contains no vectorEffect attributes", () => {
    expect(findMatches(/\bvectorEffect\b/)).toEqual([]);
  });

  it("contains no macOS modifier glyphs in source files", () => {
    expect(findMatches(/[⌘⌥⇧⌫]/)).toEqual([]);
  });
});
