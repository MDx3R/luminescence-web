import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const glyphsPath = path.join(root, "src/components/icon-glyphs.generated.ts");

const source = readFileSync(glyphsPath, "utf8");
const namesMatch = source.match(
  /export const iconNames = \[([\s\S]*?)\] as const;/u,
);
if (!namesMatch) {
  console.error("iconNames не найден в icon-glyphs.generated.ts");
  process.exit(1);
}
const names = [...namesMatch[1].matchAll(/"([^"]+)"/gu)].map((m) => m[1]);

const sizes = ["sm", "md", "lg"];

function storyExportId(name, size) {
  return name.replace(/-/gu, "_") + "_" + size;
}

const storyBlocks = names.flatMap((name) =>
  sizes.map((size) => {
    const id = storyExportId(name, size);
    return `export const ${id}: Story = {
  args: { name: "${name}", size: "${size}", className: "text-muted" },
};`;
  }),
);

const file = `/** Сгенерировано scripts/generate-icon-stories.mjs — не править вручную. */
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";

const meta = {
  title: "components/Icon",
  component: Icon,
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

${storyBlocks.join("\n\n")}
`;

const outPath = path.join(root, "src/components/icon.stories.tsx");
writeFileSync(outPath, file, "utf8");
console.log(`Сторей: ${names.length * sizes.length} → ${outPath}`);