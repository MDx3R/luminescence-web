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

  it("reaches every story-imported @/ module from src/app/", () => {
    const ALLOWED_STAGE_5C_UI_PRIMITIVES = new Set([
      "components/ui/chip.tsx",
      "components/ui/kbd.tsx",
      "components/ui/radio.tsx",
      "components/ui/status-time.tsx",
      "components/ui/tile.tsx",
      "shared/ui/island/index.ts",
      "shared/ui/radio/index.ts",
    ]);

    const collectMatchingFiles = (
      dir: string,
      predicate: (fileName: string) => boolean
    ): string[] => {
      const results: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results.push(...collectMatchingFiles(fullPath, predicate));
        } else if (predicate(entry.name)) {
          results.push(fullPath);
        }
      }
      return results;
    };

    const resolveModuleFile = (basePath: string): string | null => {
      const candidates = [
        basePath,
        `${basePath}.ts`,
        `${basePath}.tsx`,
        path.join(basePath, "index.ts"),
        path.join(basePath, "index.tsx"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return candidate;
        }
      }
      return null;
    };

    const extractSpecifiers = (filePath: string): string[] => {
      const content = fs.readFileSync(filePath, "utf8");
      const specifiers: string[] = [];
      const staticRe =
        /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
      for (const match of content.matchAll(staticRe)) {
        if (match[1]) specifiers.push(match[1]);
      }
      const dynamicRe = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
      for (const match of content.matchAll(dynamicRe)) {
        if (match[1]) specifiers.push(match[1]);
      }
      return specifiers;
    };

    const resolveSpecifier = (
      fromFile: string,
      specifier: string
    ): string | null => {
      if (specifier.startsWith("@/")) {
        return resolveModuleFile(path.join(SRC_ROOT, specifier.slice(2)));
      }
      if (specifier.startsWith(".")) {
        return resolveModuleFile(
          path.resolve(path.dirname(fromFile), specifier)
        );
      }
      return null;
    };

    const entrypoints = collectMatchingFiles(
      path.join(SRC_ROOT, "app"),
      (name) => /\.(ts|tsx)$/.test(name) && !/\.(test|stories)\./.test(name)
    );

    const reachable = new Set<string>();
    const queue = [...entrypoints];
    while (queue.length > 0) {
      const current = queue.pop()!;
      if (reachable.has(current)) continue;
      reachable.add(current);
      for (const spec of extractSpecifiers(current)) {
        const resolved = resolveSpecifier(current, spec);
        if (resolved && !reachable.has(resolved)) {
          queue.push(resolved);
        }
      }
    }

    const storyFiles = collectMatchingFiles(SRC_ROOT, (name) =>
      name.endsWith(".stories.tsx")
    );
    const unreachable: string[] = [];
    for (const storyFile of storyFiles) {
      const storyRel = path.relative(SRC_ROOT, storyFile).replace(/\\/g, "/");
      for (const spec of extractSpecifiers(storyFile)) {
        if (!spec.startsWith("@/")) continue;
        const resolved = resolveSpecifier(storyFile, spec);
        if (!resolved) {
          unreachable.push(`${storyRel} -> ${spec} (unresolved)`);
          continue;
        }
        const targetRel = path.relative(SRC_ROOT, resolved).replace(/\\/g, "/");
        if (
          !reachable.has(resolved) &&
          !ALLOWED_STAGE_5C_UI_PRIMITIVES.has(targetRel)
        ) {
          unreachable.push(`${storyRel} -> @/${targetRel}`);
        }
      }
    }

    expect(unreachable).toEqual([]);
  });
});
