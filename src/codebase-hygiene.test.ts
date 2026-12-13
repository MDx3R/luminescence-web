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

const LEGACY_DIRECTORIES = [
  "components",
  "lib",
  "stores",
  "mocks",
  "features/agents",
  "features/chats",
  "features/documents",
  "features/folders",
  "features/home",
  "features/library",
  "features/models",
  "features/presets",
  "features/profile",
  "features/sources",
  "features/workspace",
] as const;

const FSD_LAYER_RANK = {
  shared: 0,
  entities: 1,
  features: 2,
  widgets: 3,
  views: 4,
  app: 5,
} as const;

type FsdLayer = keyof typeof FSD_LAYER_RANK;

const SLICED_LAYERS = new Set<FsdLayer>([
  "entities",
  "features",
  "widgets",
  "views",
]);

function isFsdLayer(segment: string | undefined): segment is FsdLayer {
  return segment !== undefined && segment in FSD_LAYER_RANK;
}

function collectMatchingFiles(
  dir: string,
  predicate: (fileName: string) => boolean
): string[] {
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
}

function collectSourceFiles(dir: string): string[] {
  return collectMatchingFiles(
    dir,
    (name) =>
      /\.(ts|tsx|css)$/.test(name) &&
      !/\.test\./.test(name) &&
      name !== "globals.css"
  );
}

function collectProductionTsFiles(dir: string): string[] {
  return collectMatchingFiles(
    dir,
    (name) => /\.(ts|tsx)$/.test(name) && !/\.(test|stories)\./.test(name)
  );
}

function extractSpecifiers(filePath: string): string[] {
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
    // Самостоятельные примитивы дизайн-системы, которые ещё не задействованы
    // на текущих маршрутах, но имеют эталонные снимки в Storybook VRT.
    const ALLOWED_STANDALONE_DS_PRIMITIVES = new Set([
      "shared/ui/island/index.ts",
      "shared/ui/native-select/index.ts",
      "shared/ui/radio/index.ts",
    ]);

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

    const entrypoints = collectProductionTsFiles(path.join(SRC_ROOT, "app"));

    const reachable = new Set<string>();
    const queue = [...entrypoints];
    while (queue.length > 0) {
      const current = queue.pop();
      if (!current || reachable.has(current)) continue;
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
          !ALLOWED_STANDALONE_DS_PRIMITIVES.has(targetRel)
        ) {
          unreachable.push(`${storyRel} -> @/${targetRel}`);
        }
      }
    }

    expect(unreachable).toEqual([]);
  });
});

describe("FSD architectural boundaries", () => {
  it("contains zero retired legacy directories", () => {
    const existing = LEGACY_DIRECTORIES.filter((dir) =>
      fs.existsSync(path.join(SRC_ROOT, dir))
    );
    expect(existing).toEqual([]);
  });

  it("enforces strictly unidirectional layer imports", () => {
    const violations: string[] = [];
    for (const file of collectProductionTsFiles(SRC_ROOT)) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, "/");
      const fromLayer = rel.split("/")[0];
      if (!isFsdLayer(fromLayer)) continue;

      for (const spec of extractSpecifiers(file)) {
        if (!spec.startsWith("@/")) continue;
        const targetLayer = spec.slice(2).split("/")[0];
        if (!isFsdLayer(targetLayer)) continue;

        if (FSD_LAYER_RANK[targetLayer] > FSD_LAYER_RANK[fromLayer]) {
          violations.push(`${rel} -> ${spec} (${fromLayer} -> ${targetLayer})`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("forbids sibling cross-imports between slices on the same layer", () => {
    const violations: string[] = [];
    for (const file of collectProductionTsFiles(SRC_ROOT)) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, "/");
      const [fromLayer, fromSlice] = rel.split("/");
      if (!isFsdLayer(fromLayer) || !SLICED_LAYERS.has(fromLayer) || !fromSlice)
        continue;

      for (const spec of extractSpecifiers(file)) {
        if (!spec.startsWith("@/")) continue;
        const [targetLayer, targetSlice, subSegment, crossConsumer] = spec
          .slice(2)
          .split("/");
        if (targetLayer !== fromLayer || !targetSlice) continue;
        if (targetSlice === fromSlice) continue;

        // В FSD v2.1 допустимы только явные @x/<consumer> контракты между сущностями.
        const isAllowedEntityCrossApi =
          fromLayer === "entities" &&
          subSegment === "@x" &&
          crossConsumer === fromSlice;
        if (!isAllowedEntityCrossApi) {
          violations.push(`${rel} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("forbids deep-imports into another slice's internal segments", () => {
    const violations: string[] = [];
    for (const file of collectProductionTsFiles(SRC_ROOT)) {
      const rel = path.relative(SRC_ROOT, file).replace(/\\/g, "/");
      const [fromLayer, fromSlice] = rel.split("/");

      for (const spec of extractSpecifiers(file)) {
        if (!spec.startsWith("@/")) continue;
        const parts = spec.slice(2).split("/");
        const [targetLayer, targetSlice, subSegment] = parts;
        if (!isFsdLayer(targetLayer) || !SLICED_LAYERS.has(targetLayer))
          continue;
        if (!targetSlice) continue;

        const isSameSlice =
          fromLayer === targetLayer && fromSlice === targetSlice;
        if (isSameSlice || parts.length <= 2) continue;

        const isServerEntrypoint =
          parts.length === 3 &&
          (subSegment === "server" || subSegment === "index.server");
        const isCrossEntrypoint = parts.length === 4 && subSegment === "@x";

        if (!isServerEntrypoint && !isCrossEntrypoint) {
          violations.push(`${rel} -> ${spec}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
