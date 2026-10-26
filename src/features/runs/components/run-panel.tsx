"use client";

import { DocumentIcon, FileIcon, RunMapIcon } from "@/components/icons";
import {
  SidePanelHeader,
  type SidePanelTab,
} from "@/components/side-panel-header";
import { Tabs, TabsPanel } from "@/components/ui/tabs";
import { RunMapView } from "@/features/runs/components/run-map-view";
import { formatChangeTime } from "@/features/runs/format";
import { listRunFiles } from "@/features/runs/run-summary";
import type { RunPanelTab } from "@/features/runs/store/run-store";
import {
  useRunStore,
  useRunView,
} from "@/features/runs/store/run-store-context";
import { formatCount } from "@/lib/plural";
import { FILE_FORMS } from "@/lib/word-forms";

const TABS: SidePanelTab<RunPanelTab>[] = [
  { value: "map", label: "Ход запуска", icon: RunMapIcon },
  { value: "files", label: "Файлы запуска", icon: DocumentIcon },
];

function isRunPanelTab(value: unknown): value is RunPanelTab {
  return TABS.some((tab) => tab.value === value);
}

/** Правая панель чата запуска: ход запуска с картой графа и файлы. */
export function RunPanel() {
  const tab = useRunStore((state) => state.panelTab);
  const setTab = useRunStore((state) => state.setPanelTab);
  const togglePanel = useRunStore((state) => state.togglePanel);

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        if (isRunPanelTab(value)) setTab(value);
      }}
      className="h-full min-w-0 bg-surface"
      render={<aside aria-label="Панель запуска" />}
    >
      <SidePanelHeader
        label="Панели запуска"
        tabs={TABS}
        activeTab={tab}
        onClose={togglePanel}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <TabsPanel value="map">
          <RunMapView />
        </TabsPanel>
        <TabsPanel value="files">
          <RunFiles />
        </TabsPanel>
      </div>
    </Tabs>
  );
}

/** Файлы папки запуска, которые создавали и меняли в этом чате. */
function RunFiles() {
  const folder = useRunStore((state) => state.context.graph.runFolder.name);
  const files = useRunView(listRunFiles);

  return (
    <div className="flex flex-col gap-0.5 px-2.5 pt-3 pb-5">
      <p className="px-1.5 pb-2 font-mono text-caption text-subtle-foreground">
        папка {folder} · {formatCount(files.length, FILE_FORMS)} этого чата
      </p>
      <ul className="flex flex-col gap-0.5">
        {files.map((file) => (
          <li
            key={file.name}
            className="flex min-w-0 items-start gap-[9px] px-2 py-[7px]"
          >
            <FileIcon className="mt-px size-[15px] shrink-0 text-muted-foreground" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-mono text-meta">{file.name}</span>
              <span className="text-meta leading-[1.4] text-subtle-foreground">
                {file.authors}
              </span>
            </span>
            <span className="text-caption whitespace-nowrap text-subtle-foreground">
              {file.at === null ? "сейчас" : formatChangeTime(file.at)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
