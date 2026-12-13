import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { fillGlyphInners, iconNames, strokeGlyphInners } from "./icon-glyphs";

const normalizeSvgInner = (raw: string) => raw.replace(/\s+/g, " ").trim();

const extractSvgInner = (svg: string) => {
  const match = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  return match?.[1] ? normalizeSvgInner(match[1]) : "";
};

const normalizeFillTokens = (raw: string, name: string) =>
  normalizeSvgInner(raw)
    .replaceAll(`lum-${name}-g`, "g")
    .replaceAll("var(--accent-glow)", "#8F8FEA")
    .replaceAll("var(--accent)", "#5B5BD6");

describe("icon-glyphs", () => {
  it("covers all 106 DS iconNames with non-empty SVG inner markup", () => {
    expect(iconNames).toHaveLength(106);
    for (const name of iconNames) {
      if (name === "logo-dot" || name === "quick-actions") {
        expect(fillGlyphInners[name]).toBeTruthy();
        expect(fillGlyphInners[name]).toContain("<");
      } else {
        expect(strokeGlyphInners[name]).toBeTruthy();
        expect(strokeGlyphInners[name]).toContain("<");
      }
    }
  });

  it("matches luminescence-design assets/Icons/*.svg when sibling repo is present", () => {
    const dsIconsDir = path.resolve(
      process.cwd(),
      "..",
      "luminescence-design",
      "design-system",
      "project",
      "assets",
      "Icons"
    );

    if (!existsSync(dsIconsDir)) {
      return;
    }

    for (const name of iconNames) {
      const svgPath = path.join(dsIconsDir, `${name}.svg`);
      if (!existsSync(svgPath)) {
        continue;
      }

      const dsInner = extractSvgInner(readFileSync(svgPath, "utf8"));
      const localInner =
        name === "logo-dot" || name === "quick-actions"
          ? normalizeFillTokens(fillGlyphInners[name], name)
          : normalizeSvgInner(strokeGlyphInners[name]);

      expect(localInner, `SVG mismatch for ${name}`).toBe(dsInner);
    }
  });
});
