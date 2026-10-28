"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink, PanelRight } from "lucide-react";
import { useMemo } from "react";
import { Group, Panel } from "react-resizable-panels";

import { GraphIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { ResizeHandle } from "@/components/ui/resize-handle";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useChatName } from "@/features/folders/hooks";
import { graphQueries } from "@/features/graphs/api";
import { runQueries } from "@/features/runs/api";
import { AgentHistory } from "@/features/runs/components/agent-history";
import { GraphOverviewDialog } from "@/features/runs/components/graph-overview-dialog";
import { RunComposer } from "@/features/runs/components/run-composer";
import {
  RunScheduler,
  RunTreeSync,
  RunToast,
} from "@/features/runs/components/run-effects";
import { RunFeed } from "@/features/runs/components/run-feed";
import { RunPanel } from "@/features/runs/components/run-panel";
import { createRunContext } from "@/features/runs/context";
import {
  RunStoreProvider,
  useRunStore,
} from "@/features/runs/store/run-store-context";
import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";
import { formatDayMonth } from "@/lib/activity-time";

/**
 * Чат, начатый с графа: пользователь пишет оркестратору, оркестратор ведёт
 * агентов по графу, в том числе параллельно, и вызывает агентов вне графа.
 */
export function RunChatScreen({
  chatId,
  title,
}: {
  chatId: string;
  title: string;
}) {
  const { data: chat } = useSuspenseQuery(runQueries.chat(chatId));
  if (!chat) throw new Error(`Нет сценария запуска для чата ${chatId}`);
  const { data: graph } = useSuspenseQuery(graphQueries.detail(chat.graph.id));
  if (!graph) throw new Error(`Нет графа ${chat.graph.id}`);
  const context = useMemo(() => createRunContext(chat, graph), [chat, graph]);
  const name = useChatName(chatId, title);

  return (
    <RunStoreProvider key={chatId} context={context}>
      <RunLayout title={name} />
      <RunScheduler />
      <RunTreeSync />
      <RunToast />
      <GraphOverviewDialog />
    </RunStoreProvider>
  );
}

function RunLayout({ title }: { title: string }) {
  const panelOpen = useRunStore((state) => state.panelOpen);
  const historyStepId = useRunStore((state) => state.historyStepId);

  return (
    <Group orientation="horizontal" className="h-full">
      <Panel id="run" minSize={480}>
        <div className="flex h-full min-w-0 flex-col">
          <RunHeader title={title} />
          {historyStepId ? (
            <AgentHistory key={historyStepId} stepId={historyStepId} />
          ) : (
            <RunFeed />
          )}
          <RunComposer />
        </div>
      </Panel>
      {panelOpen && <ResizeHandle />}
      {panelOpen && (
        <Panel
          id="run-panel"
          defaultSize={340}
          minSize={300}
          maxSize={440}
          groupResizeBehavior="preserve-pixel-size"
        >
          <RunPanel />
        </Panel>
      )}
    </Group>
  );
}

function RunHeader({ title }: { title: string }) {
  const graphName = useRunStore((state) => state.context.graph.name);
  const version = useRunStore((state) => state.context.chat.graph.version);
  const finishedAt = useRunStore((state) => state.context.chat.finishedAt);
  const panelOpen = useRunStore((state) => state.panelOpen);
  const togglePanel = useRunStore((state) => state.togglePanel);
  const setOverviewOpen = useRunStore((state) => state.setOverviewOpen);
  const graphTip = `Показать весь граф «${graphName}» v${version}${
    finishedAt ? ` · пройден ${formatDayMonth(finishedAt)}` : ""
  }`;

  return (
    <header className="flex h-11 shrink-0 items-center gap-1.5 border-b border-border px-2">
      <SidebarToggle />
      <ToolbarDivider />
      <h1 className="min-w-0 truncate text-title font-semibold">{title}</h1>
      <Tooltip>
        <TooltipTrigger
          aria-label={graphTip}
          onClick={() => setOverviewOpen(true)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-[5px] rounded-md bg-separator py-[3px] pr-2 pl-1.5 text-meta whitespace-nowrap text-body-foreground hover:bg-hover"
        >
          <GraphIcon aria-hidden className="size-[13px] stroke-[1.8]" />
          {graphName} · v{version}
          <ExternalLink
            aria-hidden
            className="size-[11px] stroke-2 text-subtle-foreground"
          />
        </TooltipTrigger>
        <TooltipContent>{graphTip}</TooltipContent>
      </Tooltip>
      <span className="flex-1" />
      <IconButton
        label={panelOpen ? "Скрыть панель запуска" : "Показать панель запуска"}
        tooltipAlign="end"
        onClick={togglePanel}
      >
        <PanelRight />
      </IconButton>
    </header>
  );
}
