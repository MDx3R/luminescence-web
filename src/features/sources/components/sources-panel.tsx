"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Globe, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentType, type SVGProps, useState } from "react";

import {
  FileIcon,
  FolderDocumentIcon,
  SavedChatIcon,
  UploadSourceIcon,
} from "@/components/icons";
import { RenameField } from "@/components/sidebar/rename-field";
import {
  SidebarEmpty,
  SidebarGroupLabel,
  SidebarPanel,
  sidebarRowClassName,
} from "@/components/sidebar/sidebar-panel";
import { ContextMenu } from "@/components/ui/context-menu";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { sourceQueries, useRenameSource } from "@/features/sources/api";
import { SourceFilters } from "@/features/sources/components/source-filters";
import { TagLabel } from "@/features/sources/components/tag-label";
import { type SourceFilter, filterSources } from "@/features/sources/filter";
import type { Source, SourceKind } from "@/features/sources/model";
import { useSourceMenu } from "@/features/sources/use-source-menu";
import { type FolderRef, useCurrentFolder } from "@/features/workspace/hooks";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { renameTarget, useRenameStore } from "@/stores/rename";

const KIND_ICON: Record<
  SourceKind,
  {
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    className: string;
    label: string;
  }
> = {
  file: {
    icon: FileIcon,
    className: "text-muted-foreground",
    label: "Загружен из файла",
  },
  link: { icon: Globe, className: "text-tool", label: "Добавлен по ссылке" },
  chat: {
    icon: SavedChatIcon,
    className: "text-accent",
    label: "Сохранён из чата",
  },
  "folder-document": {
    icon: FolderDocumentIcon,
    className: "text-warning-foreground",
    label: "Сохранён из документа папки",
  },
};

type Scope = "folder" | "library";

/** Источники папки или всей библиотеки с фильтром по областям и тегам. */
export function SourcesPanel() {
  const folder = useCurrentFolder();
  // Выбор и фильтр относятся к папке: при смене папки они сбрасываются.
  return <SourcesBrowser key={folder?.id ?? "library"} folder={folder} />;
}

function SourcesBrowser({ folder }: { folder: FolderRef | null }) {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const { data: tags } = useSuspenseQuery(sourceQueries.tags());
  const [scope, setScope] = useState<Scope>("folder");
  const [filter, setFilter] = useState<SourceFilter | null>(null);

  // Вне папки показывается только библиотека.
  const folderId = folder && scope === "folder" ? folder.id : null;
  const available = filterSources(sources, folderId, null);
  const shown = filterSources(sources, folderId, filter, scopes);

  return (
    <SidebarPanel
      actions={
        <>
          <IconButton label="Загрузить источник">
            <UploadSourceIcon />
          </IconButton>
          <IconButton label="Поиск по источникам">
            <Search />
          </IconButton>
        </>
      }
    >
      {folder && (
        <SegmentedControl<Scope>
          label="Где искать источники"
          options={[
            { value: "folder", label: folder.name },
            { value: "library", label: "Вся библиотека" },
          ]}
          value={scope}
          onValueChange={setScope}
          className="mx-1"
        />
      )}
      {available.length === 0 ? (
        <SidebarEmpty>В папке пока нет источников</SidebarEmpty>
      ) : (
        <>
          <SourceFilters
            sources={available}
            scopes={scopes}
            tags={tags}
            filter={filter}
            onFilterChange={setFilter}
          />
          <div className="flex flex-col gap-px">
            <SidebarGroupLabel>
              документы · {shown.length}
              {shown.length < available.length && ` из ${available.length}`}
            </SidebarGroupLabel>
            {shown.length === 0 && <SidebarEmpty />}
            {shown.map((source) => (
              <SourceRow key={source.id} source={source} />
            ))}
          </div>
        </>
      )}
    </SidebarPanel>
  );
}

function SourceRow({ source }: { source: Source }) {
  const href = routes.source(source.id);
  const current = usePathname() === href;
  const menu = useSourceMenu(source);
  const renaming = useRenameStore(
    (state) => state.target === renameTarget("source", source.id)
  );
  const stopRename = useRenameStore((state) => state.stopRename);
  const renameSource = useRenameSource();
  const kind = KIND_ICON[source.kind];
  const Icon = kind.icon;
  const description = source.origin
    ? `${kind.label} · ${source.origin}`
    : kind.label;
  const rowClassName = cn(
    sidebarRowClassName,
    "flex-col items-stretch gap-[3px] px-2.5 py-1.5"
  );
  const tags = (
    <span className="flex flex-wrap gap-[3px] pl-[22px]">
      {source.tags.map((tag) => (
        <TagLabel key={tag} tag={tag} />
      ))}
    </span>
  );

  if (renaming) {
    return (
      <div className={rowClassName}>
        <span className="flex min-w-0 items-center gap-[7px]">
          <Icon aria-hidden className={cn("size-[15px]", kind.className)} />
          <RenameField
            name={source.name}
            label="Новое название источника"
            onRename={(name) => renameSource(source.id, name)}
            onDone={stopRename}
          />
        </span>
        {tags}
      </div>
    );
  }
  return (
    <ContextMenu title={`Источник · ${source.name}`} entries={menu}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={rowClassName}
      >
        <span className="flex min-w-0 items-center gap-[7px]">
          <Tooltip>
            <TooltipTrigger
              render={<span />}
              role="img"
              aria-label={description}
              className="inline-flex shrink-0"
            >
              <Icon aria-hidden className={cn("size-[15px]", kind.className)} />
            </TooltipTrigger>
            <TooltipContent align="start">{description}</TooltipContent>
          </Tooltip>
          <span className="min-w-0 flex-1 truncate">{source.name}</span>
          <span className="font-mono text-micro text-subtle-foreground">
            v{source.version}
          </span>
        </span>
        {tags}
      </Link>
    </ContextMenu>
  );
}
