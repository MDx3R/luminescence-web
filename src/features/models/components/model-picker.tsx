"use client";

import { Icon } from "@/components/icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type ModelPickerItem = {
  id: string;
  providerLetter: string;
  providerTone: "anthropic" | "openai";
  name: string;
  description: string;
  badge?: "reason" | "fast";
  selected?: boolean;
};

export type ModelPickerGroup = {
  label: string;
  items: ModelPickerItem[];
};

const PROVIDER_COLORS = {
  anthropic: { color: "var(--danger)", tint: "var(--danger-tint)" },
  openai: { color: "var(--success)", tint: "var(--success-tint)" },
} as const;

type ModelQuickMenuProps = {
  label?: string;
  selectedId: string;
  items: ModelPickerItem[];
  catalogCountLabel?: string;
  onSelect?: (id: string) => void;
  onOpenCatalog?: () => void;
  onConfigure?: () => void;
  className?: string;
};

/** Быстрое меню выбора модели ответа. */
export function ModelQuickMenu({
  label = "Модель ответа",
  selectedId,
  items,
  catalogCountLabel = "Каталог: 11 моделей",
  onSelect,
  onOpenCatalog,
  onConfigure,
  className,
}: ModelQuickMenuProps) {
  const isAuto = selectedId === "auto";

  return (
    <div
      role="menu"
      aria-label={label}
      className={cn(
        "w-[var(--sidebar-w)] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="px-[var(--space-1-5)] pt-[var(--space-1-5)]">
        <button
          type="button"
          role="menuitemradio"
          aria-checked={isAuto}
          onClick={() => onSelect?.("auto")}
          className={cn(
            "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 px-[var(--space-2)] py-[7px] text-left text-ink",
            isAuto ? "bg-rail" : "bg-transparent hover:bg-rail"
          )}
        >
          <span
            aria-hidden="true"
            className="inline-flex size-6 shrink-0 items-center justify-center text-accent"
          >
            <Icon name="quick-actions" size="lg" className="size-6" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="inline-flex h-7 items-center gap-[var(--space-1-5)] self-start text-ui-row font-medium text-accent-ink">
              Auto
            </span>
            <span className="text-[12px] leading-[1.35] text-subtle">
              Модель подбирается под каждый запрос
            </span>
          </span>
          {isAuto ? (
            <span aria-hidden="true" className="inline-flex text-accent">
              <Icon name="check" size="md" />
            </span>
          ) : null}
        </button>

        <div className="mx-[2px] my-[var(--space-1)] h-px bg-line" />

        {items.map((item) => {
          const selected = item.id === selectedId;
          const tone = PROVIDER_COLORS[item.providerTone];
          return (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              onClick={() => onSelect?.(item.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 px-[var(--space-2)] py-[7px] text-left text-ink",
                selected ? "bg-rail" : "bg-transparent hover:bg-rail"
              )}
            >
              <Tile
                size={24}
                color={tone.color}
                tint={tone.tint}
                className="leading-[1.5]"
              >
                {item.providerLetter}
              </Tile>
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="inline-flex items-center gap-[var(--space-1-5)] text-ui-row font-medium">
                  {item.name}
                </span>
                <span className="text-[12px] leading-[1.35] text-subtle">
                  {item.description}
                </span>
              </span>
              {selected ? (
                <span aria-hidden="true" className="inline-flex text-accent">
                  <Icon name="check" size="md" />
                </span>
              ) : null}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenCatalog}
          className="flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[7px] text-left text-ink hover:bg-rail"
        >
          <Tile size={24} color="var(--muted)" tint="var(--fill)">
            <Icon name="layout-grid" size="md" />
          </Tile>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="inline-flex items-center gap-[var(--space-1-5)] text-ui-row font-medium">
              Все модели
            </span>
            <span className="text-[12px] leading-[1.35] text-subtle">
              {catalogCountLabel}
            </span>
          </span>
          <span aria-hidden="true" className="inline-flex self-center text-subtle">
            <Icon name="chevron-right" size="sm" />
          </span>
        </button>
      </div>

      <div className="px-[var(--space-1-5)] pb-[var(--space-1-5)]">
        <div className="mx-[2px] my-[var(--space-1)] h-px bg-line" />
        <button
          type="button"
          onClick={onConfigure}
          className="flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[7px] text-left text-ui-row text-ink hover:bg-rail"
        >
          <span
            aria-hidden="true"
            className="inline-flex w-6 shrink-0 justify-center text-muted"
          >
            <Icon name="sliders-horizontal" size="md" />
          </span>
          Настроить модель
        </button>
      </div>
    </div>
  );
}

type ModelCatalogProps = {
  label?: string;
  query: string;
  onQueryChange?: (query: string) => void;
  showBack?: boolean;
  onBack?: () => void;
  activeFilter?: "all" | "reason" | "fast";
  onFilterChange?: (filter: "all" | "reason" | "fast") => void;
  groups: ModelPickerGroup[];
  onSelect?: (id: string) => void;
  onShowMore?: () => void;
  onConfigure?: () => void;
  className?: string;
};

/** Каталог моделей с поиском, фильтрами и группами провайдеров. */
export function ModelCatalog({
  label = "Каталог моделей",
  query,
  onQueryChange,
  showBack = false,
  onBack,
  activeFilter = "all",
  onFilterChange,
  groups,
  onSelect,
  onShowMore,
  onConfigure,
  className,
}: ModelCatalogProps) {
  return (
    <div
      role="listbox"
      aria-label={label}
      className={cn(
        "w-[340px] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="box-content flex h-[var(--palette-row-h)] items-center gap-[var(--space-2)] border-b border-fill px-[var(--space-3)]">
        {showBack ? (
          <button
            type="button"
            aria-label="Назад"
            onClick={onBack}
            className="inline-flex size-[var(--icon-md)] shrink-0 cursor-pointer items-center justify-center rounded-xs border-0 bg-transparent p-0 text-subtle hover:text-ink"
          >
            <Icon name="chevron-left" size="md" />
          </button>
        ) : (
          <Icon name="search" size="md" className="shrink-0 text-subtle" />
        )}
        <input
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder="Модель или провайдер…"
          aria-label="Поиск модели"
          className="min-w-0 flex-1 border-0 bg-transparent px-[2px] py-px text-ui text-ink outline-none placeholder:text-faint"
        />
      </div>

      <div className="flex flex-nowrap gap-[var(--space-1)] px-[var(--space-2-5)] pt-[var(--space-2)] pb-[var(--space-1)]">
        {(
          [
            { id: "all", label: "Все" },
            { id: "reason", label: "Рассуждения" },
            { id: "fast", label: "Быстрые" },
          ] as const
        ).map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => onFilterChange?.(chip.id)}
            className={cn(
              "h-6 shrink-0 cursor-pointer rounded-pill border-0 px-[9px] text-[12px] leading-[1.35]",
              activeFilter === chip.id
                ? "bg-ink text-on-ink"
                : "bg-fill text-muted hover:text-ink"
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="px-[5px] pt-[2px] pb-[var(--space-1-5)]">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
              {group.label}
            </div>
            {group.items.map((item) => {
              const tone = PROVIDER_COLORS[item.providerTone];
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={Boolean(item.selected)}
                  onClick={() => onSelect?.(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 px-[var(--space-2)] py-[6px] text-left text-ink",
                    item.selected
                      ? "bg-fill"
                      : "bg-transparent hover:bg-rail"
                  )}
                >
                  <Tile
                    size={24}
                    color={tone.color}
                    tint={tone.tint}
                    className="leading-[1.5]"
                  >
                    {item.providerLetter}
                  </Tile>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ui-row font-medium">
                      {item.name}
                    </span>
                    <span className="text-[12px] leading-[1.35] text-subtle">
                      {item.description}
                    </span>
                  </span>
                  {item.badge === "reason" ? (
                    <span className="inline-flex h-[18px] shrink-0 items-center rounded-pill bg-accent-tint px-[var(--space-1-5)] text-[10.5px] font-medium text-accent-ink">
                      рассуждения
                    </span>
                  ) : item.badge === "fast" ? (
                    <span className="inline-flex h-[18px] shrink-0 items-center rounded-pill bg-success-tint px-[var(--space-1-5)] text-[10.5px] font-medium text-success">
                      быстрая
                    </span>
                  ) : null}
                  {item.selected ? (
                    <span aria-hidden="true" className="inline-flex text-accent">
                      <Icon name="check" size="md" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
        {onShowMore ? (
          <button
            type="button"
            onClick={onShowMore}
            className="mt-[var(--space-1)] flex h-[var(--row-h)] w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-[12px] leading-[1.35] text-subtle hover:bg-rail hover:text-ink"
          >
            Показать больше
          </button>
        ) : null}
      </div>

      <div className="px-[var(--space-1-5)] pb-[var(--space-1-5)]">
        <div className="mx-[2px] my-[var(--space-1)] h-px bg-hover" />
        <button
          type="button"
          onClick={onConfigure}
          className="flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[7px] text-left text-ui-row text-ink hover:bg-rail"
        >
          <span
            aria-hidden="true"
            className="inline-flex w-6 shrink-0 justify-center text-muted"
          >
            <Icon name="sliders-horizontal" size="md" />
          </span>
          Настроить модель
        </button>
      </div>
    </div>
  );
}

type ModelAgentPageProps = {
  autoModel: boolean;
  onAutoModelChange?: (checked: boolean) => void;
  reasoningDepth: "auto" | "low" | "medium" | "high";
  onReasoningDepthChange?: (value: "auto" | "low" | "medium" | "high") => void;
  contextStrategy: "summarize" | "window";
  onContextStrategyChange?: (value: "summarize" | "window") => void;
  className?: string;
};

/** Секция «Модель» на странице настройки агента. */
export function ModelAgentPage({
  autoModel,
  onAutoModelChange,
  reasoningDepth,
  onReasoningDepthChange,
  contextStrategy,
  onContextStrategyChange,
  className,
}: ModelAgentPageProps) {
  return (
    <div className={cn("w-[480px] max-w-full", className)}>
      <div className="mb-[var(--space-3)] text-ui-title text-ink">Модель</div>
      <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-auto-border bg-auto-surface p-[var(--space-3)]">
        <span
          aria-hidden="true"
          className="inline-flex size-6 shrink-0 items-center justify-center text-accent"
        >
          <Icon name="quick-actions" size="lg" className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="inline-flex h-7 items-center gap-[var(--space-2)] self-start text-ui-row font-medium text-accent-ink">
            Auto
          </span>
          <span className="text-[12px] leading-[1.35] text-subtle">
            Модель подбирается под каждый запрос
          </span>
        </span>
        <Switch
          checked={autoModel}
          onCheckedChange={onAutoModelChange}
          aria-label="Auto"
        />
      </div>

      <div className="mt-[var(--space-4)] grid grid-cols-2 gap-[var(--space-4)]">
        <div className="flex flex-col gap-[var(--space-1-5)]">
          <span className="text-[12px] leading-[1.35] text-muted">
            Глубина рассуждений
          </span>
          <SegmentedControl
            label="Глубина рассуждений"
            value={reasoningDepth}
            onValueChange={(value) => onReasoningDepthChange?.(value)}
            itemClassName="px-0 font-normal data-pressed:font-medium disabled:text-faint disabled:opacity-100"
            options={[
              { value: "auto", label: "Гибкая" },
              { value: "low", label: "Низкая", disabled: autoModel },
              { value: "medium", label: "Средняя", disabled: autoModel },
              { value: "high", label: "Высокая", disabled: autoModel },
            ]}
          />
        </div>

        <div className="flex flex-col gap-[var(--space-1-5)]">
          <span className="text-[12px] leading-[1.35] text-muted">
            Длинная история
          </span>
          <SegmentedControl
            label="Длинная история"
            value={contextStrategy}
            onValueChange={(value) => onContextStrategyChange?.(value)}
            options={[
              { value: "summarize", label: "Сжимать" },
              { value: "window", label: "Окно" },
            ]}
          />
        </div>
      </div>

      <button
        type="button"
        aria-expanded="false"
        className="mt-[var(--space-3)] inline-flex h-7 cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent px-[var(--space-1-5)] text-ui-row text-muted hover:bg-hover hover:text-ink"
      >
        <Icon name="chevron-right" size="sm" />
        Параметры генерации
      </button>
    </div>
  );
}

/** Карточка выбранной вручную модели при выключенном Auto. */
export function ModelAutoOffCard({
  providerLetter = "A",
  name = "Claude Sonnet 5.5",
  description = "Anthropic · 1M · баланс · $$",
  onSwitch,
  onToggleAuto,
  className,
}: {
  providerLetter?: string;
  name?: string;
  description?: string;
  onSwitch?: () => void;
  onToggleAuto?: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "box-border flex w-[480px] max-w-full items-center gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]",
        className
      )}
    >
      <Tile
        size={24}
        color="var(--danger)"
        tint="var(--danger-tint)"
        className="leading-[1.5]"
      >
        {providerLetter}
      </Tile>
      <button
        type="button"
        onClick={onSwitch}
        className="flex min-w-0 flex-1 cursor-pointer flex-col border-0 bg-transparent p-0 text-left"
      >
        <span className="inline-flex items-center gap-[var(--space-1-5)] text-ui-row font-medium text-ink">
          {name}
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        </span>
        <span className="text-[12px] leading-[1.35] text-subtle">
          {description}
        </span>
      </button>
      <Switch
        checked={false}
        onCheckedChange={onToggleAuto}
        aria-label="Auto"
        className="bg-line-control"
      />
    </div>
  );
}
