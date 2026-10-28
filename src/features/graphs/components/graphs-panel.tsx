"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NewAgentIcon } from "@/components/icons";
import {
  SidebarPanel,
  sidebarRowClassName,
} from "@/components/sidebar/sidebar-panel";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { graphQueries } from "@/features/graphs/api";
import { describeGraph } from "@/features/graphs/summary";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useCreateDialogStore } from "@/stores/create-dialog";

/** «Мои агенты»: в интерфейсе граф называется агентом. */
export function GraphsPanel() {
  const { data: graphs } = useSuspenseQuery(graphQueries.list());
  const pathname = usePathname();
  const openCreate = useCreateDialogStore((state) => state.openCreate);

  return (
    <SidebarPanel
      actions={
        <>
          <IconButton label="Новый агент" onClick={() => openCreate("graph")}>
            <NewAgentIcon />
          </IconButton>
          <IconButton label="Поиск агентов">
            <Search />
          </IconButton>
        </>
      }
    >
      <div className="flex flex-col gap-px">
        {graphs.map((graph) => {
          const href = routes.graph(graph.id);
          return (
            <Link
              key={graph.id}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(sidebarRowClassName, "gap-[9px] px-2 py-[7px]")}
            >
              <EntityAvatar
                size="lg"
                initial={graph.initial}
                color={graph.avatar.color}
                tint={graph.avatar.tint}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{graph.name}</span>
                <span className="truncate text-caption text-subtle-foreground">
                  {describeGraph(graph)}
                </span>
              </span>
              {graph.runs.waiting > 0 && (
                <Tooltip>
                  <TooltipTrigger
                    render={<span />}
                    className="rounded-lg bg-warning-soft px-1.5 py-px text-micro text-warning-foreground"
                  >
                    {graph.runs.waiting}
                  </TooltipTrigger>
                  <TooltipContent align="end">Запуск ждёт вас</TooltipContent>
                </Tooltip>
              )}
            </Link>
          );
        })}
      </div>
    </SidebarPanel>
  );
}
