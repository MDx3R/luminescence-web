"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Globe, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";

import {
  ChatIcon,
  DocumentIcon,
  FileIcon,
  UploadSourceIcon,
} from "@/components/icons";
import {
  SidebarGroupLabel,
  SidebarPanel,
  sidebarRowClassName,
} from "@/components/sidebar/sidebar-panel";
import { IconButton } from "@/components/ui/icon-button";
import { sourceQueries } from "@/features/sources/api";
import type { SourceKind } from "@/features/sources/model";
import { formatCount } from "@/lib/plural";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const KIND_ICON: Record<SourceKind, ComponentType<SVGProps<SVGSVGElement>>> = {
  file: FileIcon,
  link: Globe,
  chat: ChatIcon,
  "folder-document": DocumentIcon,
};

const KIND_LABEL: Record<SourceKind, string> = {
  file: "Файл",
  link: "Ссылка",
  chat: "Из чата",
  "folder-document": "Документ папки",
};

export function SourcesPanel() {
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const pathname = usePathname();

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
      <div className="flex flex-col gap-px">
        <SidebarGroupLabel>
          {formatCount(sources.length, ["документ", "документа", "документов"])}
        </SidebarGroupLabel>
        {sources.map((source) => {
          const href = routes.source(source.id);
          const Icon = KIND_ICON[source.kind];
          return (
            <Link
              key={source.id}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                sidebarRowClassName,
                "flex-col items-stretch gap-[3px] px-2.5 py-1.5"
              )}
            >
              <span className="flex min-w-0 items-center gap-[7px]">
                <span role="img" aria-label={KIND_LABEL[source.kind]}>
                  <Icon
                    aria-hidden
                    className="size-[15px] shrink-0 text-muted-foreground"
                  />
                </span>
                <span className="min-w-0 flex-1 truncate">{source.name}</span>
                <span className="font-mono text-micro text-subtle-foreground">
                  v{source.version}
                </span>
              </span>
              <span className="flex flex-wrap gap-[3px] pl-[22px]">
                {source.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-[3px] bg-separator px-[5px] font-mono text-micro text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </Link>
          );
        })}
      </div>
    </SidebarPanel>
  );
}
