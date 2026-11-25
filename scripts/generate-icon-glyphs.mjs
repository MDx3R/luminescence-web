import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const iconsDirectory = path.resolve(
  root,
  "../luminescence-design/design-system/project/assets/Icons",
);

/** Заливка: hex из файла заменяется на токены при генерации. */
const fillNames = new Set(["logo-dot", "quick-actions"]);

function stripLicenseComment(source) {
  return source.replace(/^\s*<!--[\s\S]*?-->\s*/u, "").trim();
}

/** @param {string} raw */
function innerFromSvg(raw) {
  const stripped = stripLicenseComment(raw);
  const openEnd = stripped.indexOf(">");
  const closeStart = stripped.lastIndexOf("</svg>");
  if (openEnd === -1 || closeStart === -1) {
    throw new Error("Некорректный SVG");
  }
  let inner = stripped.slice(openEnd + 1, closeStart).trim();
  inner = inner
    .replace(/\sstroke="#[^"]*"/gu, ' stroke="currentColor"')
    .replace(/\sfill="#[^"]*"/gu, (match) => {
      if (match.includes('fill="none"')) return match;
      return ' fill="currentColor"';
    });
  return inner;
}

function main() {
  if (!existsSync(iconsDirectory)) {
    console.error("Каталог Icons не найден:", iconsDirectory);
    process.exit(1);
  }

  const files = readdirSync(iconsDirectory)
    .filter((entry) => entry.endsWith(".svg"))
    .map((entry) => entry.slice(0, -".svg".length))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  /** @param {string} inner */
  function tokenizeFill(inner) {
    return inner
      .replace(/#5B5BD6/giu, "var(--accent)")
      .replace(/#8F8FEA/giu, "var(--accent-glow)");
  }

  /** @type {{ name: string, mode: "fill" | "stroke", inner?: string }[]} */
  const entries = [];

  for (const name of files) {
    const raw = readFileSync(path.join(iconsDirectory, `${name}.svg`), "utf8");
    if (fillNames.has(name)) {
      entries.push({
        name,
        mode: "fill",
        inner: tokenizeFill(innerFromSvg(raw)),
      });
      continue;
    }
    entries.push({ name, mode: "stroke", inner: innerFromSvg(raw) });
  }

  const lines = [
    "/** Сгенерировано scripts/generate-icon-glyphs.mjs — не править вручную. */",
    "",
    'export const iconNames = [',
    ...files.map((name) => `  "${name}",`),
    "] as const;",
    "",
    "export type IconName = (typeof iconNames)[number];",
    "",
    'export type IconSize = "lg" | "md" | "sm";',
    "",
    "export const iconBox = { lg: 18, md: 16, sm: 12 } as const;",
    "",
    "export const iconStroke = {",
    '  lg: "var(--stroke-18)",',
    '  md: "var(--stroke-16)",',
    '  sm: "var(--stroke-12)",',
    "} as const;",
    "",
    "export const strokeGlyphInners: Record<",
    '  Exclude<IconName, "logo-dot" | "quick-actions">,',
    "  string",
    "> = {",
  ];

  for (const entry of entries) {
    if (entry.mode === "fill") continue;
    const escaped = entry.inner
      .replace(/\\/gu, "\\\\")
      .replace(/`/gu, "\\`")
      .replace(/\$/gu, "\\$");
    lines.push(`  "${entry.name}": \`${escaped}\`,`);
  }

  lines.push("};", "");

  lines.push(
    'export const fillGlyphInners: Record<"logo-dot" | "quick-actions", string> = {',
  );
  for (const entry of entries) {
    if (entry.mode !== "fill") continue;
    const escaped = entry.inner
      .replace(/\\/gu, "\\\\")
      .replace(/`/gu, "\\`")
      .replace(/\$/gu, "\\$");
    lines.push(`  "${entry.name}": \`${escaped}\`,`);
  }
  lines.push("};", "");

  const outPath = path.join(root, "src/components/icon-glyphs.generated.ts");
  writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");
  console.log(`Записано ${files.length} имён в ${outPath}`);
}

main();