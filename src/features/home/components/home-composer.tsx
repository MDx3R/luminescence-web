"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ComposerTextarea } from "@/features/chats/components/composer-controls";
import { createdChatNotice, folderChoice } from "@/features/home/frame";
import {
  HOME_FOLDER_CHOICES,
  HOME_FOLDER_NONE,
  type HomeFolderChoice,
} from "@/features/home/model";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

/**
 * Поле «С чего начнём?». Отправка и выбор папки — то, что делает артборд:
 * тост и смена чипа. Скрепка, оркестратор и модель на артборде без действия.
 */
export function HomeComposer() {
  const showToast = useToastStore((state) => state.showToast);
  const [draft, setDraft] = useState("");
  const [folderId, setFolderId] = useState(HOME_FOLDER_NONE.id);
  const folder = folderChoice(folderId);
  const ready = createdChatNotice(draft, folder.name) !== null;

  function submit() {
    const notice = createdChatNotice(draft, folder.name);
    if (!notice) return;
    setDraft("");
    showToast(notice, undefined, "bottom");
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="rounded-[14px] border border-line-control bg-surface shadow-hairline"
    >
      <label className="block px-3.5 pt-3 pb-1">
        <span className="sr-only">Сообщение агенту</span>
        <ComposerTextarea
          value={draft}
          onValueChange={setDraft}
          onSubmit={submit}
          autoFocus
          placeholder="С чего начнём? # — документ или источник"
          className="p-[var(--space-0-5)] text-ui text-ink placeholder:text-faint"
        />
      </label>
      <div className="flex items-center gap-1 px-2 pt-1 pb-2">
        <IconButton
          type="button"
          size="md"
          label="Прикрепить файл"
          tooltipSide="top"
          delay={0}
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="paperclip" size="md" />
        </IconButton>
        <FolderPicker folder={folder} onSelect={setFolderId} />
        <QuietChip label="Источники" className="px-2">
          <Icon name="sources" size="md" className="shrink-0 text-cite" />
          <span>Все источники</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </QuietChip>
        <div className="flex-1" />
        {/* На артборде у этих чипов нет обработчика. */}
        <QuietChip label="Оркестратор" className="pr-2 pl-[5px]">
          <span
            aria-hidden
            className="inline-flex size-[var(--icon-lg)] items-center justify-center rounded-[var(--radius-check)] bg-check-via text-[10px] font-semibold text-accent"
          >
            У
          </span>
          <span className="truncate">Универсальный</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </QuietChip>
        <span aria-hidden="true" className="h-4 w-px bg-line-strong" />
        <QuietChip label="Модель" className="px-2 text-accent-ink">
          <Icon name="quick-actions" size="md" className="shrink-0" />
          <span>Auto</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </QuietChip>
        <IconButton
          type="button"
          size="md"
          label="Голосовой ввод"
          tooltipSide="top"
          delay={0}
          className="shrink-0 rounded-full [&_svg]:size-[var(--icon-lg)]"
        >
          <Icon name="mic" size="lg" />
        </IconButton>
        <SendButton ready={ready} />
      </div>
    </form>
  );
}

function QuietChip({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        delay={0}
        className={cn(
          "inline-flex h-7 max-w-[220px] cursor-pointer items-center gap-1.5 rounded-full text-ui-meta font-normal text-ink hover:bg-hover",
          className
        )}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

function FolderPicker({
  folder,
  onSelect,
}: {
  folder: HomeFolderChoice;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span className="relative inline-flex">
      <Tooltip>
        <TooltipTrigger
          type="button"
          delay={0}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-7 max-w-[220px] cursor-pointer items-center gap-1.5 rounded-full px-2 text-ui-meta font-normal text-ink hover:bg-hover"
        >
          <FolderMark folder={folder} />
          <span className="truncate">{folder.name}</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </TooltipTrigger>
        <TooltipContent side="top">Где создать чат</TooltipContent>
      </Tooltip>
      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Закрыть"
            onClick={() => setOpen(false)}
            className="z-50 fixed inset-0 cursor-default"
          />
          <div
            role="listbox"
            aria-label="Где создать чат"
            className="z-50 absolute top-[var(--control-lg)] left-0 w-[var(--popover-w)] rounded-lg border border-line-strong bg-surface p-1 shadow-pop"
          >
            {HOME_FOLDER_CHOICES.map((item) => {
              const selected = item.id === folder.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelect(item.id);
                    setOpen(false);
                  }}
                  className="flex h-[var(--row-h)] w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-ui-row text-ink hover:bg-hover"
                >
                  <FolderMark folder={item} menu />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  {selected && (
                    <Icon name="check" size="md" className="text-accent-ink" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </span>
  );
}

function FolderMark({
  folder,
  menu = false,
}: {
  folder: HomeFolderChoice;
  menu?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        menu
          ? "size-[var(--icon-lg)] rounded-[var(--radius-check)] text-[10px]"
          : "size-[var(--icon-md)] rounded-sm text-[9.5px]"
      )}
      style={{ backgroundColor: folder.tint, color: folder.hue }}
    >
      {folder.name.charAt(0)}
    </span>
  );
}

function SendButton({ ready }: { ready: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="submit"
        delay={0}
        disabled={!ready}
        aria-label="Отправить"
        className={cn(
          "ml-1 inline-flex size-[var(--control-sm)] items-center justify-center rounded-full text-on-ink",
          ready ? "cursor-pointer bg-ink" : "cursor-default bg-line-check"
        )}
      >
        <Icon name="send" size="md" />
      </TooltipTrigger>
      <TooltipContent side="top">Отправить · Enter</TooltipContent>
    </Tooltip>
  );
}
