"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useState } from "react";

import type {
  AgentAvatarHue,
  AgentMemoryEntry,
  AgentRecord,
} from "@/entities/agent";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export interface AgentCategoryGroup {
  title: string;
  items: readonly string[];
}

/** Системные категории агентов (Agents.dc.html@37f6649). */
export const SYSTEM_AGENT_CATEGORIES: readonly AgentCategoryGroup[] = [
  {
    title: "Учёба и наука",
    items: [
      "Исследование",
      "Учёба",
      "Проверка",
      "Математика",
      "Иностранные языки",
    ],
  },
  {
    title: "Текст",
    items: ["Письмо", "Перевод", "Презентации", "Креатив"],
  },
  {
    title: "Данные и техника",
    items: ["Данные и код", "Программирование"],
  },
  {
    title: "Предметные",
    items: ["Право", "Экономика", "Медицина"],
  },
  {
    title: "Прочее",
    items: ["Карьера", "Общие"],
  },
] as const;

const DEFAULT_AGENT_CATEGORIES: Readonly<Record<string, string>> = {
  "Аналитик литературы": "Исследование",
  Нормоконтролёр: "Проверка",
  Нормоконтроль: "Проверка",
  Методолог: "Математика",
  "Научный руководитель": "Исследование",
  "Научный редактор": "Письмо",
  Статистик: "Математика",
  Рецензент: "Проверка",
  "Рецензент ВАК": "Исследование",
  Переводчик: "Перевод",
  Репетитор: "Учёба",
};

export const HUE_DOT_CLASS: Readonly<Record<AgentAvatarHue, string>> = {
  accent: "bg-accent",
  teal: "bg-teal",
  csv: "bg-csv",
  amber: "bg-amber",
  danger: "bg-danger",
  rose: "bg-rose",
  tag: "bg-tag",
  slate: "bg-slate",
};

const RU_MONTHS_SHORT = [
  "янв.",
  "февр.",
  "мар.",
  "апр.",
  "мая",
  "июн.",
  "июл.",
  "авг.",
  "сент.",
  "окт.",
  "нояб.",
  "дек.",
] as const;

function formatShortRuDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "28 окт.";
  }
  const day = date.getDate();
  const month = RU_MONTHS_SHORT[date.getMonth()] ?? "окт.";
  return `${day} ${month}`;
}

/** Определяет системную категорию агента по имени или первому совпавшему тегу. */
export function resolveDefaultAgentCategory(agent: AgentRecord): string {
  const byName = DEFAULT_AGENT_CATEGORIES[agent.name];
  if (byName) return byName;
  for (const group of SYSTEM_AGENT_CATEGORIES) {
    for (const item of group.items) {
      if (agent.tags.some((tag) => tag.toLowerCase() === item.toLowerCase())) {
        return item;
      }
    }
  }
  return "Общие";
}

/** Формирует подпись происхождения агента под ролью (Agents.dc.html / MyAgents.dc.html). */
export function formatAgentOrigin(agent: AgentRecord): string {
  if (agent.id === "an") {
    return "Агент папки · создан 28 окт.";
  }
  if (agent.scope.kind === "local") {
    return `Агент папки · создан ${formatShortRuDate(agent.createdAt)}`;
  }
  if (agent.librarySourceId) {
    return `Из библиотеки · Luminescence · сохранён ${formatShortRuDate(agent.createdAt)}`;
  }
  return `Создан с нуля · ${formatShortRuDate(agent.createdAt)}`;
}

const KNOWN_MEMORY_PROVENANCE: Readonly<Record<string, string>> = {
  "lmem-an-1": "из чата «Идеи для методологии» · 30 окт.",
  "lmem-an-2": "из чата «Выбор темы» · 28 окт.",
  "lmem-an-3": "добавлено вручную · 1 нояб.",
  "lmem-nc-1": "из чата «Оформление графиков» · 30 окт.",
};

/** Возвращает источник и дату записи памяти агента. */
export function formatMemoryProvenance(entry: AgentMemoryEntry): string {
  const known = KNOWN_MEMORY_PROVENANCE[entry.id];
  if (known) return known;
  return `добавлено вручную · ${formatShortRuDate(entry.createdAt)}`;
}

export interface AgentCategoryPickerProps {
  value: string;
  disabled?: boolean;
  onChange: (category: string) => void;
}

/** Кнопка выбора системной категории агента с поиском по группам (`agent-cat-btn`). */
export function AgentCategoryPicker({
  value,
  disabled = false,
  onChange,
}: AgentCategoryPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredGroups = SYSTEM_AGENT_CATEGORIES.map((group) => ({
    title: group.title,
    items: group.items.filter(
      (item) => !normalizedQuery || item.toLowerCase().includes(normalizedQuery)
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
    >
      <PopoverPrimitive.Trigger
        disabled={disabled}
        aria-haspopup="listbox"
        className="inline-flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-1-5)] rounded-md border-0 bg-rail px-[var(--space-2-5)] font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink outline-offset-[var(--focus-ring)] hover:not-disabled:bg-hover focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:opacity-60"
      >
        <Icon name="tag" size="md" className="text-muted" aria-hidden />
        <span>{value || "Без категории"}</span>
        <Icon
          name="chevron-down"
          size="xs"
          className="text-subtle"
          aria-hidden
        />
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          side="bottom"
          align="start"
          sideOffset={6}
          className="z-50"
        >
          <PopoverPrimitive.Popup className="box-border flex w-[var(--popover-w)] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop outline-none">
            <label className="flex items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)] py-[var(--space-2)]">
              <Icon
                name="search"
                size="md"
                className="text-faint"
                aria-hidden
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Найти категорию"
                aria-label="Найти категорию"
                className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
              />
            </label>

            <div
              role="listbox"
              aria-label="Категория"
              className="flex max-h-[calc(var(--row-h)*7)] flex-col overflow-y-auto p-[var(--space-1)]"
            >
              {filteredGroups.length === 0 ? (
                <div className="px-[var(--space-2)] py-[var(--space-3)] text-center text-[length:var(--text-sm)] text-subtle">
                  Нет такой категории
                </div>
              ) : (
                filteredGroups.map((group) => (
                  <div
                    key={group.title}
                    role="group"
                    aria-label={group.title}
                    className="flex flex-col"
                  >
                    <div
                      aria-hidden="true"
                      className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle"
                    >
                      {group.title}
                    </div>
                    {group.items.map((item) => {
                      const selected = item === value;
                      return (
                        <button
                          key={item}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChange(item);
                            setOpen(false);
                            setQuery("");
                          }}
                          className={cn(
                            "flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left font-sans text-ui-row text-ink hover:bg-hover",
                            selected && "bg-selected font-medium"
                          )}
                        >
                          <span className="min-w-0 flex-1 truncate">
                            {item}
                          </span>
                          {selected ? (
                            <Icon
                              name="check"
                              size="md"
                              className="shrink-0 text-accent"
                              aria-hidden
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
