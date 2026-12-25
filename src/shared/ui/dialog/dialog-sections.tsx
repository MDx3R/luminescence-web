"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { type ReactNode, useId } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";

const dialogActionButtonVariants = cva(
  "box-border inline-flex h-[var(--row-h)] cursor-pointer items-center justify-center gap-[var(--space-1-5)] rounded-sm border border-transparent px-[var(--space-3)] text-ui-row whitespace-nowrap",
  {
    variants: {
      variant: {
        fill: "bg-ink text-on-ink hover:bg-ink-body",
        line: "border-line-strong bg-surface text-ink hover:bg-hover",
        quiet: "bg-transparent text-ink hover:bg-hover",
        "danger-fill": "bg-danger font-medium text-on-ink hover:opacity-92",
      },
    },
    defaultVariants: { variant: "line" },
  }
);

const publishTagPillVariants = cva(
  "inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border px-[var(--space-2-5)] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        all: "",
        tag: "",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        tone: "all",
        active: true,
        className: "border-ink bg-ink text-on-ink",
      },
      {
        tone: "all",
        active: false,
        className:
          "border-transparent bg-fill text-muted hover:bg-hover hover:text-ink",
      },
      {
        tone: "tag",
        active: true,
        className: "border-tag bg-tag text-on-ink",
      },
      {
        tone: "tag",
        active: false,
        className: "border-transparent bg-tag-tint text-tag hover:border-tag",
      },
    ],
    defaultVariants: { tone: "tag", active: false },
  }
);

export type DialogActionButtonProps = VariantProps<
  typeof dialogActionButtonVariants
> & {
  onClick?: () => void;
  children: ReactNode;
  className?: string;
};

/** Кнопка действия внутри футера диалога, повторяющая канонические токены `.btn` из DS. */
export function DialogActionButton({
  variant = "line",
  onClick,
  children,
  className,
}: DialogActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(dialogActionButtonVariants({ variant }), className)}
    >
      {children}
    </button>
  );
}

export type DialogFolderSettingsRow =
  | { kind: "divider"; id: string }
  | {
      kind: "nav";
      id: string;
      leadTone: "cite" | "letter";
      leadIcon?: IconName;
      leadLetter?: string;
      title: string;
      subtitle: ReactNode;
      onClick?: () => void;
    }
  | {
      kind: "switch";
      id: string;
      leadIcon: IconName;
      title: string;
      checked: boolean;
      onToggle?: () => void;
    }
  | {
      kind: "danger";
      id: string;
      leadIcon: IconName;
      title: string;
      onClick?: () => void;
    };

export type DialogFolderSettingsBodyProps = {
  folderLetter: string;
  folderName: string;
  groupLabel: string;
  rows: DialogFolderSettingsRow[];
  onRename?: () => void;
};

/** Содержимое поповер-диалога настроек папки (`Dialog/folder-settings`). */
export function DialogFolderSettingsBody({
  folderLetter,
  folderName,
  groupLabel,
  rows,
  onRename,
}: DialogFolderSettingsBodyProps) {
  return (
    <>
      <div className="flex items-center gap-[var(--space-2-5)] border-b border-line px-[var(--space-3)] py-[var(--space-2-5)]">
        <span className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm bg-accent-tint text-[length:var(--text-tile-sm)] leading-[var(--leading-none)] font-semibold text-accent-ink">
          {folderLetter}
        </span>
        <span className="min-w-0 flex-1 truncate text-ui-title text-ink">
          {folderName}
        </span>
        <button
          type="button"
          aria-label="Переименовать"
          onClick={onRename}
          className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
        >
          <Icon name="pencil" size="sm" aria-hidden />
        </button>
      </div>
      <div className="flex flex-col p-[var(--space-1-5)]">
        <div className="px-[var(--space-2)] py-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
          {groupLabel}
        </div>
        {rows.map((row) => {
          if (row.kind === "divider") {
            return (
              <hr
                key={row.id}
                className="-mx-[var(--space-1-5)] my-[var(--space-1)] h-px w-auto self-stretch border-0 bg-line"
              />
            );
          }
          if (row.kind === "danger") {
            return (
              <button
                key={row.id}
                type="button"
                onClick={row.onClick}
                className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-danger hover:bg-danger-tint"
              >
                <span
                  aria-hidden
                  className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm text-danger"
                >
                  <Icon name={row.leadIcon} size="md" />
                </span>
                <span className="min-w-0 flex-1 truncate text-danger">
                  {row.title}
                </span>
              </button>
            );
          }
          if (row.kind === "switch") {
            return (
              <button
                key={row.id}
                type="button"
                role="switch"
                aria-checked={row.checked}
                onClick={row.onToggle}
                className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
              >
                <span
                  aria-hidden
                  className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm text-muted"
                >
                  <Icon name={row.leadIcon} size="md" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="min-w-0 flex-1 leading-[var(--leading-ui)] whitespace-normal text-ink">
                    {row.title}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "relative inline-block h-[var(--status)] w-[var(--row-h)] shrink-0 rounded-pill p-0",
                    row.checked ? "bg-accent" : "bg-fill"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-[var(--space-0-5)] size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline",
                      row.checked
                        ? "right-[var(--space-0-5)]"
                        : "left-[var(--space-0-5)]"
                    )}
                  />
                </span>
              </button>
            );
          }

          return (
            <button
              key={row.id}
              type="button"
              onClick={row.onClick}
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
            >
              <span
                aria-hidden
                className={cn(
                  "inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm",
                  row.leadTone === "cite" && "bg-cite-tint text-cite",
                  row.leadTone === "letter" &&
                    "bg-accent-tint text-[length:var(--text-tile-sm)] font-semibold text-accent"
                )}
              >
                {row.leadTone === "letter"
                  ? row.leadLetter
                  : row.leadIcon && <Icon name={row.leadIcon} size="md" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="min-w-0 flex-1 truncate text-ink">
                  {row.title}
                </span>
                <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {row.subtitle}
                </span>
              </span>
              <span aria-hidden className="inline-flex text-faint">
                <Icon name="chevron-right" size="12" />
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export type DialogPublishKnowledgeItem = {
  id: string;
  checked: boolean;
  tileTone: "cite" | "pdf";
  tileIcon?: IconName;
  tileExt?: string;
  title: string;
  meta: string;
};

export type DialogPublishBodyProps = {
  visibility: "link" | "library";
  previewName: string;
  previewDescription: string;
  knowledgeSelectedSummary: string;
  knowledgeEnabled: boolean;
  tags: { id: string; label: string; active?: boolean; isAll?: boolean }[];
  knowledgeItems: DialogPublishKnowledgeItem[];
  commentDefaultValue?: string;
};

/** Содержимое диалога публикации агента (`Dialog/agent-publish`). */
export function DialogPublishBody({
  visibility,
  previewName,
  previewDescription,
  knowledgeSelectedSummary,
  knowledgeEnabled,
  tags,
  knowledgeItems,
  commentDefaultValue,
}: DialogPublishBodyProps) {
  const commentId = useId();

  return (
    <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pt-[var(--space-1)] pb-[var(--space-4)]">
      <div
        role="radiogroup"
        aria-label="Видимость публикации"
        className="box-border flex w-full gap-[var(--space-0-5)] rounded-md bg-fill p-[var(--space-0-5)]"
      >
        {(
          [
            { value: "link", label: "По ссылке" },
            { value: "library", label: "В библиотеку" },
          ] as const
        ).map((opt) => {
          const active = opt.value === visibility;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              className={cn(
                "flex h-[var(--seg-h)] flex-1 cursor-pointer items-center justify-center rounded-sm border-0 px-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap",
                active
                  ? "bg-surface font-medium text-ink shadow-seg"
                  : "bg-transparent text-muted hover:text-ink"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-start gap-[var(--space-3)] rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)]">
        <span className="inline-flex size-[var(--row-h)] shrink-0 items-center justify-center rounded-card bg-accent-tint text-accent-ink">
          <Icon name="sources" size="lg" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
          <div className="flex min-w-0 items-baseline justify-between gap-[var(--space-2)]">
            <span className="truncate text-ui-title text-ink">
              {previewName}
            </span>
          </div>
          <p className="m-0 line-clamp-2 text-[length:var(--text-xs)] leading-[var(--leading-normal)] text-muted">
            {previewDescription}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-[var(--space-2)]">
        <div className="flex items-center justify-between gap-[var(--space-3)]">
          <span className="inline-flex min-w-0 items-baseline gap-[var(--space-2)]">
            <span className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink">
              Базы знаний и источники
            </span>
            <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
              {knowledgeSelectedSummary}
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={knowledgeEnabled}
            aria-label="Приложить знания"
            className={cn(
              "relative inline-block h-[var(--status)] w-[var(--row-h)] shrink-0 cursor-pointer rounded-pill border-0 p-0",
              knowledgeEnabled ? "bg-accent" : "bg-fill"
            )}
          >
            <span
              className={cn(
                "absolute top-[var(--space-0-5)] size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline",
                knowledgeEnabled
                  ? "right-[var(--space-0-5)]"
                  : "left-[var(--space-0-5)]"
              )}
            />
          </button>
        </div>

        <div
          role="group"
          aria-label="Фильтр по тегам"
          className="flex min-w-0 flex-wrap items-center gap-[var(--space-1)]"
        >
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              aria-pressed={Boolean(tag.active)}
              className={publishTagPillVariants({
                tone: tag.isAll ? "all" : "tag",
                active: Boolean(tag.active),
              })}
            >
              {tag.label}
            </button>
          ))}
        </div>

        <div className="flex max-h-[calc(var(--row-h)*6)] flex-col gap-[var(--space-0-5)] overflow-y-auto rounded-lg border border-line bg-surface p-[var(--space-1-5)]">
          {knowledgeItems.map((item) => (
            <label
              key={item.id}
              className="box-border flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
            >
              <input
                type="checkbox"
                checked={item.checked}
                readOnly
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "box-border inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center rounded-check border-[length:var(--check-border)]",
                  item.checked
                    ? "border-accent bg-accent text-surface"
                    : "border-line-check bg-surface text-surface"
                )}
              >
                {item.checked ? <Icon name="check" size="12" /> : null}
              </span>
              {item.tileTone === "cite" ? (
                <span className="inline-flex size-[var(--status)] shrink-0 items-center justify-center rounded-sm bg-cite-tint text-cite">
                  {item.tileIcon ? (
                    <Icon name={item.tileIcon} size="sm" aria-hidden />
                  ) : null}
                </span>
              ) : (
                <span className="inline-flex size-[var(--status)] shrink-0 items-center justify-center rounded-sm bg-danger-tint text-[length:var(--text-4xs)] leading-[var(--leading-none)] font-semibold tracking-[-0.02em] text-danger uppercase">
                  {item.tileExt}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
              <span className="shrink-0 text-[length:var(--text-xs)] text-subtle tabular-nums">
                {item.meta}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex w-full flex-col gap-[var(--space-1)]">
        <label
          htmlFor={commentId}
          className="flex items-baseline gap-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted"
        >
          Примечание к версии{" "}
          <span className="font-normal text-subtle">необязательно</span>
        </label>
        <textarea
          id={commentId}
          rows={2}
          placeholder="Что нового или чем полезен агент…"
          defaultValue={commentDefaultValue}
          className="box-border max-h-[var(--textarea-max-h)] min-h-[calc(var(--space-8)*2)] w-full resize-none overflow-y-auto rounded-sm border border-line-control bg-surface px-[var(--space-3)] py-[var(--space-2)] font-sans text-[length:var(--text-sm)] leading-[var(--leading-normal)] font-normal text-ink outline-none placeholder:text-faint"
        />
      </div>
    </div>
  );
}

export type DialogUpdateRowItem = {
  id: string;
  title: string;
  pills: string[];
};

export type DialogUpdateBodyProps = {
  banner: string;
  sectionLabel: string;
  rows: DialogUpdateRowItem[];
};

/** Содержимое диалога обновления агента (`Dialog/agent-update`). */
export function DialogUpdateBody({
  banner,
  sectionLabel,
  rows,
}: DialogUpdateBodyProps) {
  return (
    <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pt-[var(--space-1)] pb-[var(--space-4)]">
      <div className="relative flex flex-col gap-[var(--space-1)] overflow-hidden rounded-md border-0 bg-bg py-[var(--space-3)] pr-[var(--space-4)] pl-[calc(var(--space-4)+var(--gutter-w))] before:absolute before:inset-y-0 before:left-0 before:w-[var(--gutter-w)] before:bg-accent before:content-['']">
        <span className="text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
          {banner}
        </span>
      </div>

      <div className="flex flex-col gap-[var(--space-2)]">
        <div className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
          {sectionLabel}
        </div>
        <div className="flex flex-col overflow-hidden rounded-lg border border-line">
          {rows.map((row, index) => (
            <div
              key={row.id}
              className={cn(
                "flex items-center gap-[var(--space-3)] bg-surface px-[var(--space-4)] py-[var(--space-2-5)]",
                index > 0 && "border-t border-line"
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                <div className="flex items-center gap-[var(--space-2)] text-[length:var(--text-sm)] font-medium text-ink">
                  {row.title}
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-[var(--space-1-5)]">
                {row.pills.map((pill) => (
                  <span
                    key={pill}
                    className="box-content inline-flex min-h-[var(--space-5)] items-center rounded-pill bg-fill px-[var(--space-2)] py-[var(--space-0-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap text-muted"
                  >
                    {pill}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
