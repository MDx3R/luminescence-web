"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile, type TileTone } from "@/shared/ui/tile";

export const DEFAULT_RECORDING_WAVE_PATH =
  "M3.82 8.00V12.00 M11.44 7.00V13.00 M19.05 5.50V14.50 M26.70 3.50V16.50 M34.31 6.00V14.00 M41.93 2.00V18.00 M49.57 4.50V15.50 M57.19 7.50V12.50 M64.80 3.00V17.00 M72.45 6.50V13.50 M80.06 8.00V12.00 M87.68 4.00V16.00 M95.32 1.50V18.50 M102.94 5.50V14.50 M110.55 7.00V13.00 M118.20 4.50V15.50 M125.81 2.50V17.50 M133.43 6.00V14.00 M141.07 7.50V12.50 M148.69 3.50V16.50 M156.30 8.00V12.00 M163.95 7.00V13.00 M171.56 5.50V14.50 M179.18 3.50V16.50 M186.82 6.00V14.00 M194.44 2.00V18.00 M202.05 4.50V15.50 M209.70 7.50V12.50 M217.31 3.00V17.00 M224.93 6.50V13.50 M232.57 8.00V12.00 M240.19 4.00V16.00 M247.80 1.50V18.50 M255.45 5.50V14.50 M263.06 7.00V13.00 M270.68 4.50V15.50 M278.32 2.50V17.50 M285.94 6.00V14.00 M293.55 7.50V12.50 M301.20 3.50V16.50 M308.81 8.00V12.00 M316.43 7.00V13.00 M324.07 5.50V14.50 M331.69 3.50V16.50 M339.30 6.00V14.00 M346.95 2.00V18.00 M354.56 4.50V15.50 M362.18 7.50V12.50 M369.82 3.00V17.00 M377.44 6.50V13.50 M385.05 8.00V12.00 M392.70 4.00V16.00 M400.31 1.50V18.50 M407.93 5.50V14.50 M415.57 7.00V13.00 M423.19 4.50V15.50 M430.80 2.50V17.50 M438.45 6.00V14.00 M446.06 7.50V12.50 M453.68 3.50V16.50 M461.32 8.00V12.00 M468.94 7.00V13.00 M476.55 5.50V14.50 M484.20 3.50V16.50 M491.81 6.00V14.00 M499.43 2.00V18.00 M507.07 4.50V15.50 M514.69 7.50V12.50 M522.30 3.00V17.00 M529.95 6.50V13.50 M537.56 8.00V12.00 M545.18 4.00V16.00";

export interface ComposerDraftSegment {
  type?: "source" | "agent";
  text: string;
}

export interface ComposerWorkingAgent {
  id: string;
  initial: string;
  tone: TileTone;
  name: string;
  task: string;
  clickable?: boolean;
  onClick?: () => void;
}

export interface ComposerWorkingGroup {
  summaryLabel: string;
  faces: readonly { initial: string; tone: TileTone }[];
  expanded: boolean;
  onToggle?: () => void;
  agents?: readonly ComposerWorkingAgent[];
}

export interface ComposerFileEditRow {
  id: string;
  path: string;
  add: string;
  del: string;
  onOpen?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
}

export interface ComposerFileEditsBand {
  summaryLabel: string;
  expanded: boolean;
  onToggle?: () => void;
  onRejectAll?: () => void;
  onAcceptAll?: () => void;
  files?: readonly ComposerFileEditRow[];
}

export interface ComposerRecordingConfig {
  duration: string;
  onCancel?: () => void;
  onDone?: () => void;
  onSend?: () => void;
  wavePath?: string;
}

export interface ComposerAttachment {
  id: string;
  name: string;
  ext?: string;
  tone?: TileTone;
  removeLabel?: string;
  onRemove?: () => void;
}

export interface ComposerAgentChipConfig {
  initial: string;
  tone: TileTone;
  name: string;
  expanded?: boolean;
  onClick?: () => void;
}

export interface ComposerFolderChipConfig {
  label: string;
  initial?: string;
  tone?: TileTone;
  expanded?: boolean;
  onClick?: () => void;
}

export interface ComposerAllLibraryChipConfig {
  label?: string;
  closeLabel?: string;
  onClose?: () => void;
}

export interface ModelTriggerProps {
  /** Метка переопределённой модели; null означает режим «По агенту». */
  overrideLabel: string | null;
  expanded?: boolean;
  onClick?: () => void;
  onReset?: () => void;
  className?: string;
}

/** Переключатель модели чата: «По агенту» (приглушённый) или контрастное переопределение с точкой и сбросом в 1 клик. */
export function ModelTrigger({
  overrideLabel,
  expanded = false,
  onClick,
  onReset,
  className,
}: ModelTriggerProps) {
  const isOverridden = Boolean(overrideLabel);

  return (
    <span className={cn("inline-flex items-center", className)}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-label={
          isOverridden
            ? `Модель чата: ${overrideLabel}`
            : "Модель чата: по агенту"
        }
        onClick={onClick}
        className={cn(
          "inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
          isOverridden ? "font-medium text-ink" : "font-normal text-muted"
        )}
      >
        {isOverridden ? (
          <span
            aria-hidden="true"
            className="size-[var(--dot-size)] shrink-0 rounded-pill bg-accent"
          />
        ) : null}
        <span>{isOverridden ? overrideLabel : "По агенту"}</span>
        <Icon name="chevron-down" size="sm" className="shrink-0" aria-hidden />
      </button>
      {isOverridden && onReset ? (
        <IconButton
          size="xs"
          label="Сбросить модель к настройкам агента"
          tooltip="Вернуть «По агенту»"
          onClick={onReset}
        >
          <Icon name="close" size="sm" aria-hidden />
        </IconButton>
      ) : null}
    </span>
  );
}

export interface ComposerProps {
  compact?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  autoFocus?: boolean;
  inputAriaLabel?: string;
  /** Статичные сегменты черновика (для предпросмотра с #источником или @агентом). */
  draftSegments?: readonly ComposerDraftSegment[];
  /** Живое зеркало токенов поверх textarea. */
  mirrorSegments?: readonly ComposerDraftSegment[];
  /** Верхние полосы работающих агентов (1–2 строки). */
  workingAgents?: readonly ComposerWorkingAgent[];
  /** Сворачиваемая группа работающих агентов (3+ агента). */
  workingGroup?: ComposerWorkingGroup;
  /** Полоса ожидающих правок в файлах. */
  fileEdits?: ComposerFileEditsBand;
  /** Произвольные дополнительные верхние полосы. */
  bands?: ReactNode;
  /** Прикреплённые файлы над полем ввода. */
  attachments?: readonly ComposerAttachment[];
  /** Режим записи голоса. */
  recording?: ComposerRecordingConfig;
  onAttach?: () => void;
  folderChip?: ComposerFolderChipConfig;
  allLibraryChip?: ComposerAllLibraryChipConfig;
  modelTrigger?: ModelTriggerProps;
  agentChip?: ComposerAgentChipConfig;
  onMic?: () => void;
  onSend?: () => void;
  onStop?: () => void;
  isStreaming?: boolean;
  sendLabel?: string;
  sendDisabled?: boolean;
  leftActions?: ReactNode;
  rightActions?: ReactNode;
  className?: string;
}

function WorkingAgentRow({ agent }: { agent: ComposerWorkingAgent }) {
  const content = (
    <>
      <Tile size="xs" tone={agent.tone}>
        {agent.initial}
      </Tile>
      <span className="flex min-w-0 flex-1 items-baseline gap-[var(--space-2)]">
        <span className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium whitespace-nowrap text-ink">
          {agent.name}
        </span>
        <span className="min-w-0 truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
          {agent.task}
        </span>
      </span>
      <StatusIndicator status="working" label="Работает" />
    </>
  );

  if (agent.clickable || agent.onClick) {
    return (
      <button
        type="button"
        onClick={agent.onClick}
        className="box-border flex min-h-[var(--control-sm)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="box-border flex min-h-[var(--control-sm)] w-full cursor-default items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-left text-ui-row text-subtle">
      {content}
    </div>
  );
}

function resolveAttachmentMeta(att: ComposerAttachment): {
  extLabel: string;
  tone: TileTone;
} {
  const match = /\.([a-z0-9]{1,5})$/i.exec(att.name);
  const rawExt = att.ext ?? (match?.[1] ? match[1].toUpperCase() : "FILE");
  const low = rawExt.toLowerCase();
  const tone: TileTone =
    att.tone ??
    (low === "pdf"
      ? "pdf"
      : low === "doc" || low === "docx"
        ? "doc"
        : low === "csv" || low === "xls" || low === "xlsx"
          ? "csv"
          : "folder");
  const extLabel = rawExt.length > 3 ? rawExt.slice(0, 3) : rawExt;
  return { extLabel, tone };
}

/** Единое поле ввода сообщений чата: полосы статусов и правок, вложения, инлайн-упоминания, голос и тулбар. */
export function Composer({
  compact = false,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  placeholder = "Спросите или дайте задание…",
  rows,
  autoFocus,
  inputAriaLabel = "Сообщение",
  draftSegments,
  mirrorSegments,
  workingAgents,
  workingGroup,
  fileEdits,
  bands,
  attachments,
  recording,
  onAttach,
  folderChip,
  allLibraryChip,
  modelTrigger,
  agentChip,
  onMic,
  onSend,
  onStop,
  isStreaming = false,
  sendLabel = "Отправить",
  sendDisabled = false,
  leftActions,
  rightActions,
  className,
}: ComposerProps) {
  const effectiveRows = rows ?? (compact ? 1 : 2);
  const hasWorkingBand =
    (workingAgents && workingAgents.length > 0) || Boolean(workingGroup);
  const hasAttachments =
    !recording && Array.isArray(attachments) && attachments.length > 0;
  const attListRef = useRef<HTMLDivElement>(null);
  const [attNav, setAttNav] = useState({ prev: false, next: false });

  const syncAttNav = () => {
    const el = attListRef.current;
    if (!el) return;
    const prev = Math.round(el.scrollLeft) > 0;
    const next = Math.ceil(el.scrollLeft + el.clientWidth) < el.scrollWidth;
    setAttNav((cur) =>
      cur.prev === prev && cur.next === next ? cur : { prev, next }
    );
  };

  useEffect(() => {
    if (!hasAttachments) return;
    syncAttNav();
  }, [hasAttachments, attachments?.length]);

  const renderFieldBody = () => {
    if (draftSegments && draftSegments.length > 0) {
      return (
        <div className="min-h-[calc(var(--space-6)*2)] min-w-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words text-ink">
          {draftSegments.map((seg, index) =>
            seg.type ? (
              <span
                key={`${seg.type}-${index}`}
                className={cn(
                  "inline-flex h-[var(--tile-24)] max-w-full items-center gap-[var(--space-1)] truncate rounded-pill px-[var(--space-2)] align-top leading-none font-normal",
                  seg.type === "source"
                    ? "bg-cite-tint text-cite"
                    : "bg-accent-tint text-accent-ink"
                )}
              >
                {seg.text}
              </span>
            ) : (
              seg.text
            )
          )}
        </div>
      );
    }

    if (mirrorSegments) {
      return (
        <div className="relative block w-full">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block overflow-hidden text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words whitespace-pre-wrap text-ink"
          >
            {mirrorSegments.map((seg, index) =>
              seg.type ? (
                <span
                  key={`${seg.type}-${index}`}
                  className={cn(
                    "inline-flex h-[var(--tile-24)] max-w-full items-center gap-[var(--space-1)] truncate rounded-pill px-[var(--space-2)] align-top leading-none font-normal",
                    seg.type === "source"
                      ? "bg-cite-tint text-cite"
                      : "bg-accent-tint text-accent-ink"
                  )}
                >
                  {seg.text}
                </span>
              ) : (
                seg.text
              )
            )}
          </div>
          <textarea
            rows={effectiveRows}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            autoFocus={autoFocus}
            aria-label={inputAriaLabel}
            onChange={onChange ? (e) => onChange(e.target.value, e) : undefined}
            onKeyDown={onKeyDown}
            className="relative block w-full resize-none border-0 bg-transparent p-0 font-sans text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-transparent caret-ink outline-none placeholder:text-faint placeholder:opacity-100"
          />
        </div>
      );
    }

    return (
      <textarea
        rows={effectiveRows}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label={inputAriaLabel}
        onChange={onChange ? (e) => onChange(e.target.value, e) : undefined}
        onKeyDown={onKeyDown}
        className="w-full resize-none border-0 bg-transparent p-0 font-sans text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink caret-ink outline-none placeholder:text-faint focus:placeholder:text-transparent"
      />
    );
  };

  return (
    <div
      data-slot="composer"
      className={cn(
        "box-border w-full rounded-xl border border-line-control bg-surface shadow-hairline",
        compact && "w-[var(--chat-panel-w)] max-w-full",
        className
      )}
    >
      {hasWorkingBand ? (
        <div
          role="status"
          aria-label="Сейчас работают"
          className="flex flex-col gap-[var(--space-2)] border-b border-line p-[var(--space-1-5)]"
        >
          {workingGroup ? (
            <>
              <div className="flex min-h-[var(--control-sm)] min-w-0 items-center gap-[var(--space-2)] px-[var(--space-2)]">
                <button
                  type="button"
                  aria-expanded={workingGroup.expanded}
                  onClick={workingGroup.onToggle}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] whitespace-nowrap text-ink"
                >
                  <Icon
                    name="chevron-right"
                    size="12"
                    className={cn(
                      "shrink-0",
                      workingGroup.expanded && "rotate-90"
                    )}
                    aria-hidden
                  />
                  <span aria-hidden="true" className="inline-flex items-center">
                    {workingGroup.faces.map((face, index) => (
                      <Tile
                        key={`${face.initial}-${index}`}
                        size="xs"
                        tone={face.tone}
                        className={cn(
                          index > 0 &&
                            "-ml-[var(--space-1)] shadow-[0_0_0_var(--focus-ring)_var(--surface)]"
                        )}
                      >
                        {face.initial}
                      </Tile>
                    ))}
                  </span>
                  <span className="min-w-0 truncate">
                    {workingGroup.summaryLabel}
                  </span>
                </button>
                {!workingGroup.expanded ? (
                  <StatusIndicator status="working" label="Работает" />
                ) : null}
              </div>
              {workingGroup.expanded && workingGroup.agents
                ? workingGroup.agents.map((agent) => (
                    <WorkingAgentRow key={agent.id} agent={agent} />
                  ))
                : null}
            </>
          ) : null}
          {!workingGroup && workingAgents
            ? workingAgents.map((agent) => (
                <WorkingAgentRow key={agent.id} agent={agent} />
              ))
            : null}
        </div>
      ) : null}

      {fileEdits ? (
        <div className="flex flex-col gap-[var(--space-2)] border-b border-line p-[var(--space-1-5)]">
          <div className="flex min-h-[var(--control-sm)] min-w-0 items-center gap-[var(--space-2)] px-[var(--space-2)]">
            <button
              type="button"
              aria-expanded={fileEdits.expanded}
              onClick={fileEdits.onToggle}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] whitespace-nowrap text-ink"
            >
              <Icon
                name="chevron-right"
                size="12"
                className={cn("shrink-0", fileEdits.expanded && "rotate-90")}
                aria-hidden
              />
              <span
                aria-hidden="true"
                className="size-[var(--space-2)] shrink-0 rounded-pill bg-wait"
              />
              <span className="min-w-0 truncate">{fileEdits.summaryLabel}</span>
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={fileEdits.onRejectAll}
              className="shrink-0 whitespace-nowrap"
            >
              Отклонить все
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={fileEdits.onAcceptAll}
              className="shrink-0 whitespace-nowrap"
            >
              Принять все
            </Button>
          </div>

          {fileEdits.expanded &&
          fileEdits.files &&
          fileEdits.files.length > 0 ? (
            <div className="flex flex-col gap-[var(--space-0-5)]">
              {fileEdits.files.map((file) => (
                <div
                  key={file.id}
                  className="box-border flex min-h-[var(--control-sm)] items-center gap-[var(--space-2)] rounded-sm pr-[var(--space-1)] pl-[var(--space-2)] text-ui-row text-subtle hover:bg-hover"
                >
                  <button
                    type="button"
                    onClick={file.onOpen}
                    className="flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink"
                  >
                    <Icon
                      name="file-text"
                      size="md"
                      className="shrink-0"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 truncate">{file.path}</span>
                    <span className="inline-flex items-center gap-[var(--space-1-5)] font-mono text-[length:var(--text-xs)]">
                      <span className="text-[var(--diff-add)]">{file.add}</span>
                      <span className="text-[var(--diff-del)]">{file.del}</span>
                    </span>
                  </button>
                  <span className="inline-flex shrink-0 items-center gap-0">
                    <IconButton
                      size="sm"
                      label="Принять изменения в файле"
                      tooltip={false}
                      onClick={file.onAccept}
                      className="size-[var(--status)]"
                    >
                      <Icon name="check" size="sm" aria-hidden />
                    </IconButton>
                    <IconButton
                      size="sm"
                      label="Отклонить изменения в файле"
                      tooltip={false}
                      onClick={file.onReject}
                      className="size-[var(--status)]"
                    >
                      <Icon name="close" size="sm" aria-hidden />
                    </IconButton>
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {bands}

      {hasAttachments && attachments ? (
        <div className="relative px-[var(--space-3)] pt-[var(--space-3)]">
          {attNav.prev ? (
            <button
              type="button"
              aria-label="Прокрутить файлы влево"
              onClick={() => {
                const el = attListRef.current;
                if (!el) return;
                if (el.scrollLeft <= 220) {
                  el.scrollTo({ left: 0, behavior: "smooth" });
                } else {
                  el.scrollBy({ left: -200, behavior: "smooth" });
                }
              }}
              style={{
                background:
                  "linear-gradient(to right, var(--surface) 55%, transparent)",
              }}
              className="absolute top-[var(--space-3)] bottom-0 left-[var(--space-3)] z-[2] inline-flex w-[var(--space-8)] cursor-pointer items-center justify-start border-0 p-0 pl-[var(--space-0-5)] text-muted hover:text-ink"
            >
              <Icon name="chevron-left" size="sm" aria-hidden />
            </button>
          ) : null}
          <div
            ref={attListRef}
            role="list"
            aria-label="Прикреплённые файлы"
            onScroll={syncAttNav}
            className="flex [scrollbar-width:none] flex-nowrap gap-[var(--space-2)] overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
          >
            {attachments.map((att) => {
              const meta = resolveAttachmentMeta(att);
              return (
                <div
                  key={att.id}
                  role="listitem"
                  className="box-border inline-flex h-[var(--control-md)] max-w-[var(--popover-w)] flex-none items-center gap-[var(--space-2)] rounded-md border border-line bg-surface pr-[var(--space-2)] pl-[var(--space-2-5)]"
                >
                  <Tile size="sm" tone={meta.tone} ext aria-hidden="true">
                    {meta.extLabel}
                  </Tile>
                  <span
                    title={att.name}
                    className="min-w-0 flex-[0_1_auto] truncate text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink"
                  >
                    {att.name}
                  </span>
                  {att.onRemove ? (
                    <button
                      type="button"
                      aria-label={att.removeLabel ?? `Убрать файл ${att.name}`}
                      onClick={att.onRemove}
                      className="inline-flex size-[var(--tile-24)] flex-none cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-subtle hover:bg-hover hover:text-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                    >
                      <Icon name="close" size="sm" aria-hidden />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
          {attNav.next ? (
            <button
              type="button"
              aria-label="Прокрутить файлы вправо"
              onClick={() => {
                const el = attListRef.current;
                if (!el) return;
                if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 220) {
                  el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
                } else {
                  el.scrollBy({ left: 200, behavior: "smooth" });
                }
              }}
              style={{
                background:
                  "linear-gradient(to left, var(--surface) 55%, transparent)",
              }}
              className="absolute top-[var(--space-3)] right-[var(--space-3)] bottom-0 z-[2] inline-flex w-[var(--space-8)] cursor-pointer items-center justify-end border-0 p-0 pr-[var(--space-0-5)] text-muted hover:text-ink"
            >
              <Icon name="chevron-right" size="sm" aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      {recording ? (
        <div className="flex items-center gap-[var(--space-2)] px-[var(--space-2)] py-[var(--space-3)]">
          <IconButton
            size="sm"
            label="Отменить запись"
            tooltip={false}
            onClick={recording.onCancel}
          >
            <Icon name="close" size="sm" aria-hidden />
          </IconButton>
          <div
            aria-hidden="true"
            className="h-[var(--space-5)] min-w-0 flex-1 text-ink"
          >
            <svg viewBox="0 0 549 20" className="block size-full">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="var(--stroke-18)"
                strokeLinecap="round"
                d={recording.wavePath ?? DEFAULT_RECORDING_WAVE_PATH}
              />
            </svg>
          </div>
          <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle tabular-nums">
            {recording.duration}
          </span>
          {recording.onDone ? (
            <IconButton
              size="sm"
              label="Готово"
              tooltip={false}
              onClick={recording.onDone}
              className="text-ink"
            >
              <Icon name="check" size="sm" aria-hidden />
            </IconButton>
          ) : null}
          <button
            type="button"
            aria-label="Отправить"
            onClick={recording.onSend}
            className="mx-[var(--space-1)] ml-auto inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:bg-ink-body hover:text-on-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
          >
            <Icon name="send" size="sm" aria-hidden />
          </button>
        </div>
      ) : (
        <>
          {draftSegments && draftSegments.length > 0 ? (
            <div className="block min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
              {renderFieldBody()}
            </div>
          ) : (
            <label className="block min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
              {renderFieldBody()}
            </label>
          )}

          <div
            className={cn(
              "box-content flex min-h-[calc(var(--control-sm)+var(--space-3))] items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]",
              compact ? "flex-nowrap" : "flex-wrap"
            )}
          >
            {onAttach ? (
              <IconButton
                size="md"
                label="Прикрепить файл"
                tooltip={false}
                onClick={onAttach}
              >
                <Icon name="paperclip" size="md" aria-hidden />
              </IconButton>
            ) : null}

            {folderChip ? (
              <button
                type="button"
                aria-haspopup={
                  folderChip.expanded !== undefined ? "listbox" : undefined
                }
                aria-expanded={folderChip.expanded}
                onClick={folderChip.onClick}
                className="inline-flex h-[var(--control-sm)] max-w-full cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal text-ink hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent max-md:max-w-[calc(var(--space-12)*3)]"
              >
                {folderChip.initial && folderChip.tone ? (
                  <Tile size="xs" tone={folderChip.tone} className="shrink-0">
                    {folderChip.initial}
                  </Tile>
                ) : (
                  <span
                    aria-hidden="true"
                    className="box-border inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm border border-dashed border-line-control text-subtle"
                  >
                    <Icon name="chat" size="12" aria-hidden />
                  </span>
                )}
                <span className="truncate">{folderChip.label}</span>
                <Icon
                  name="chevron-down"
                  size="12"
                  className="shrink-0"
                  aria-hidden
                />
              </button>
            ) : null}

            {allLibraryChip ? (
              <Chip
                variant="scope"
                onClose={allLibraryChip.onClose}
                closeLabel={
                  allLibraryChip.closeLabel ?? "Убрать «Вся библиотека»"
                }
                className="text-[length:var(--text-xs)]"
              >
                {allLibraryChip.label ?? "Вся библиотека"}
              </Chip>
            ) : null}

            {modelTrigger ? <ModelTrigger {...modelTrigger} /> : null}

            {leftActions}

            <div
              className={cn(
                "ml-auto inline-flex min-w-0 items-center gap-[var(--space-1)]",
                compact && "min-w-0"
              )}
            >
              {agentChip ? (
                <button
                  type="button"
                  aria-expanded={agentChip.expanded}
                  onClick={agentChip.onClick}
                  className={cn(
                    "inline-flex h-[var(--control-sm)] min-w-0 cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal text-ink hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent max-md:max-w-[calc(var(--space-12)*3)]",
                    compact &&
                      "max-w-[calc(var(--space-12)*3)] min-w-0 flex-[0_1_auto] overflow-hidden whitespace-nowrap"
                  )}
                >
                  <Tile size="xs" tone={agentChip.tone} className="shrink-0">
                    {agentChip.initial}
                  </Tile>
                  <span className="truncate">{agentChip.name}</span>
                  <Icon
                    name="chevron-down"
                    size="12"
                    className="shrink-0"
                    aria-hidden
                  />
                </button>
              ) : null}

              {onMic ? (
                <IconButton
                  size="md"
                  label="Голосовой ввод"
                  tooltip={false}
                  onClick={onMic}
                >
                  <Icon name="mic" size="md" aria-hidden />
                </IconButton>
              ) : null}

              {rightActions}

              {isStreaming && onStop ? (
                <button
                  type="button"
                  aria-label="Остановить генерацию"
                  onClick={onStop}
                  className="mx-[var(--space-1)] inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:bg-ink-body hover:text-on-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                >
                  <Icon name="pause" size="sm" aria-hidden />
                </button>
              ) : onSend !== undefined ? (
                <button
                  type="button"
                  aria-label={sendLabel}
                  disabled={sendDisabled}
                  onClick={onSend}
                  className="mx-[var(--space-1)] inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:not-disabled:bg-ink-body hover:not-disabled:text-on-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:bg-line-check"
                >
                  <Icon name="send" size="sm" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
