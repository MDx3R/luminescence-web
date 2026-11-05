"use client";

import { Check, EllipsisVertical } from "lucide-react";
import {
  type ReactNode,
  type RefObject,
  createContext,
  useContext,
  useRef,
} from "react";

import { AutocompleteIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSwitchItem,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { useAutoDismiss } from "@/lib/use-auto-dismiss";

/** Сколько держится уведомление над островком. */
const TOAST_MS = 2200;

/**
 * Островок внизу редактора: настройки того, что открыто, и действия
 * с ним. Окна островка открываются над ним.
 */
const IslandAnchorContext = createContext<RefObject<HTMLDivElement | null>>({
  current: null,
});

/** Окна островка встают по центру над ним, а не над своей кнопкой. */
export function useIslandAnchor(): RefObject<HTMLDivElement | null> {
  return useContext(IslandAnchorContext);
}

export function Island({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <IslandAnchorContext.Provider value={ref}>
      <div
        ref={ref}
        className="absolute bottom-[18px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-border-strong bg-surface p-1 text-label whitespace-nowrap shadow-popover"
      >
        {children}
        <IslandToast />
      </div>
    </IslandAnchorContext.Provider>
  );
}

/** Что настраивает островок: значок и название с подсказкой. */
export function IslandLabel({
  icon,
  tooltip,
  children,
}: {
  icon: ReactNode;
  tooltip: string;
  children: ReactNode;
}) {
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={<span />}
          tabIndex={0}
          className="inline-flex items-center gap-[5px] pr-2 pl-1.5 text-muted-foreground [&_svg]:size-3.5"
        >
          {icon}
          {children}
        </TooltipTrigger>
        <TooltipContent side="top">{tooltip}</TooltipContent>
      </Tooltip>
      <span aria-hidden className="h-[18px] w-px bg-border-strong" />
    </>
  );
}

/** Классы кнопок островка, открывающих окно. */
export const islandChipClassName = "h-[30px] rounded-lg";

/** Кнопка «Ещё» островка: открывает меню, в котором её подсказка. */
export function IslandMoreTrigger({ label }: { label: string }) {
  return (
    <IconButton
      render={<MenuTrigger />}
      label={label}
      tooltipSide="top"
      className="rounded-lg data-popup-open:bg-active data-popup-open:text-foreground"
    >
      <EllipsisVertical />
    </IconButton>
  );
}

/** Автодополнение в меню «Ещё»: серый текст продолжения, Tab принимает. */
export function AutocompleteSwitch() {
  const autocomplete = useDocumentStore((state) => state.autocomplete);
  const toggleAutocomplete = useDocumentStore(
    (state) => state.toggleAutocomplete
  );

  return (
    <MenuSwitchItem
      checked={autocomplete}
      onCheckedChange={toggleAutocomplete}
      className="py-[7px]"
    >
      <AutocompleteIcon className="size-4 text-muted-foreground" />
      <MenuItemText title="Автодополнение" hint="серый текст, Tab принимает" />
    </MenuSwitchItem>
  );
}

/** Название пункта меню с пояснением под ним. */
export function MenuItemText({ title, hint }: { title: string; hint: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="font-medium">{title}</span>
      <span className="text-caption text-subtle-foreground">{hint}</span>
    </span>
  );
}

export type ExportFormat = { extension: string; description: string };

/** Форматы, в которые выгружается любой текст: документ папки или источник. */
export const EXPORT_FORMATS: ExportFormat[] = [
  { extension: "md", description: "исходный Markdown" },
  { extension: "docx", description: "Word, оформление по ГОСТ 7.32" },
  { extension: "pdf", description: "для печати и отправки" },
  { extension: "html", description: "веб-страница" },
];

/** Экспорт в файл: в демо только уведомление о скачивании. */
export function ExportItems({
  formats,
  fileName,
  children,
}: {
  formats: ExportFormat[];
  fileName: string;
  /** Пункты перед форматами: например, «Как источник». */
  children?: ReactNode;
}) {
  const showToast = useDocumentStore((state) => state.showToast);

  return (
    <MenuGroup>
      <MenuGroupLabel>Экспорт</MenuGroupLabel>
      {children}
      {formats.map((format) => (
        <MenuItem
          key={format.extension}
          onClick={() =>
            showToast(`Скачивается · ${fileName}.${format.extension}`)
          }
        >
          <span className="min-w-10 font-mono text-meta text-muted-foreground">
            .{format.extension}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Как .{format.extension}</span>
            <span className="text-caption text-subtle-foreground">
              {format.description}
            </span>
          </span>
        </MenuItem>
      ))}
    </MenuGroup>
  );
}

/** Короткое уведомление над островком: экспорт, сохранение, копия. */
function IslandToast() {
  const toast = useDocumentStore((state) => state.toast);
  const dismissToast = useDocumentStore((state) => state.dismissToast);

  useAutoDismiss(toast, dismissToast, toast?.ms ?? TOAST_MS);

  if (!toast) return null;
  return (
    <div
      role="status"
      className="absolute bottom-[calc(100%+8px)] left-1/2 z-[35] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-foreground px-2.5 py-[7px] text-label whitespace-nowrap text-background shadow-dark"
    >
      <Check aria-hidden className="size-3.5 stroke-[2.2] text-toast-check" />
      {toast.text}
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.run();
            dismissToast(toast.id);
          }}
          className="-mt-0.5 -mr-1.5 -mb-0.5 ml-0.5 h-5 cursor-pointer rounded-[5px] bg-transparent px-1.5 text-label font-medium text-review"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}
