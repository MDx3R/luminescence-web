"use client";

import { AgentInspector } from "@/features/graph-editor/inspector/agent-inspector";
import { HiltInspector } from "@/features/graph-editor/inspector/hilt-inspector";
import { SettingsInspector } from "@/features/graph-editor/inspector/settings-inspector";
import type { EditorNode } from "@/features/graph-editor/model/flow";
import {
  useEditorStore,
  useSelectedNode,
} from "@/features/graph-editor/store/editor-store-context";

/** Свойства выбранного узла; набор полей зависит от типа узла. */
export function NodeInspector() {
  const node = useSelectedNode();

  if (!node) {
    return (
      <p className="p-4 text-ui text-subtle-foreground">
        Выберите узел на холсте.
      </p>
    );
  }
  // key сбрасывает локальное состояние вкладок при выборе другого узла.
  return <InspectorForNode key={node.id} node={node} />;
}

function InspectorForNode({ node }: { node: EditorNode }) {
  const agentName = useEditorStore((state) => {
    if (node.type !== "tool") return null;
    const agent = state.nodes.find((other) => other.id === node.data.agentId);
    return agent?.type === "agent" ? agent.data.name : null;
  });

  switch (node.type) {
    case "agent":
      return <AgentInspector node={node} />;
    case "hilt":
      return <HiltInspector node={node} />;
    case "tool":
      return (
        <SettingsInspector
          title={node.data.name}
          subtitle={`${node.data.variant === "group" ? "группа" : "инструмент"} · для «${agentName ?? ""}»`}
          settings={node.data.settings}
          issue={node.data.issue}
        />
      );
    case "graphInput":
      return (
        <SettingsInspector
          title="Вход"
          subtitle="начало графа · создаётся автоматически"
          settings={node.data.settings}
        />
      );
    case "graphOutput":
      return (
        <SettingsInspector
          title="Выход"
          subtitle="конец графа · создаётся автоматически"
          settings={node.data.settings}
        />
      );
  }
}
