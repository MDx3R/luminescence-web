"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";

import type { EditorNode } from "@/features/graph-editor/model/flow";
import {
  createEditorStore,
  type EditorState,
  type EditorStore,
} from "@/features/graph-editor/store/editor-store";
import type { Graph } from "@/features/graphs/model";

const EditorStoreContext = createContext<EditorStore | null>(null);

/** Стор редактора живёт, пока открыт граф: у каждого графа свой. */
export function EditorStoreProvider({
  graph,
  children,
}: {
  graph: Graph;
  children: ReactNode;
}) {
  const [store] = useState(() => createEditorStore(graph));
  return (
    <EditorStoreContext.Provider value={store}>
      {children}
    </EditorStoreContext.Provider>
  );
}

export function useEditorStore<T>(selector: (state: EditorState) => T): T {
  const store = useContext(EditorStoreContext);
  if (!store) {
    throw new Error("useEditorStore must be used inside EditorStoreProvider");
  }
  return useStore(store, selector);
}

/** Узел, открытый в правой панели: первый из выделенных. */
export function useSelectedNode(): EditorNode | undefined {
  return useEditorStore((state) => state.nodes.find((node) => node.selected));
}
