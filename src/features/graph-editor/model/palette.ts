export type ComponentCatalog = {
  tools: string[];
  groups: string[];
  control: string[];
};

export type PaletteSection = {
  id: "agents" | "tools" | "groups" | "control";
  title: string;
  /** Цвет маркера: тот же, что у узлов этого типа на холсте. */
  markerClassName: string;
  items: string[];
};

/** Секции палитры: агенты — пустой и все пресеты, затем каталог компонентов. */
export function buildPaletteSections(
  presetNames: string[],
  catalog: ComponentCatalog
): PaletteSection[] {
  return [
    {
      id: "agents",
      title: "агенты",
      markerClassName: "bg-accent",
      items: ["Пустой агент", ...presetNames],
    },
    {
      id: "tools",
      title: "инструменты",
      markerClassName: "bg-tool",
      items: catalog.tools,
    },
    {
      id: "groups",
      title: "группы и mcp",
      markerClassName: "bg-group",
      items: catalog.groups,
    },
    {
      id: "control",
      title: "управление",
      markerClassName: "bg-hilt",
      items: catalog.control,
    },
  ];
}

/** Поиск по палитре: секции без совпадений скрываются. */
export function filterPaletteSections(
  sections: PaletteSection[],
  query: string
): PaletteSection[] {
  const needle = query.trim().toLocaleLowerCase("ru");
  if (!needle) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        item.toLocaleLowerCase("ru").includes(needle)
      ),
    }))
    .filter((section) => section.items.length > 0);
}
