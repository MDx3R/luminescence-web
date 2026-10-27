"use client";

import {
  type ReactNode,
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";
import { useStore } from "zustand";

import type { FeedAnchor } from "@/features/runs/anchors";
import type { RunContext } from "@/features/runs/context";
import {
  type RunStore,
  type RunStoreState,
  createRunStore,
} from "@/features/runs/store/run-store";

const RunStoreContext = createContext<RunStore | null>(null);

/** Стор чата запуска живёт, пока чат открыт: у каждого чата свой. */
export function RunStoreProvider({
  context,
  children,
}: {
  context: RunContext;
  children: ReactNode;
}) {
  const [store] = useState(() => createRunStore(context));
  return (
    <RunStoreContext.Provider value={store}>
      {children}
    </RunStoreContext.Provider>
  );
}

export function useRunStore<T>(selector: (state: RunStoreState) => T): T {
  const store = useContext(RunStoreContext);
  if (!store) {
    throw new Error("useRunStore must be used inside RunStoreProvider");
  }
  return useStore(store, selector);
}

/**
 * Производное от запуска: карта, сводка агентов, файлы. Считается заново,
 * только когда меняется состояние запуска. derive — функция модуля, а не
 * замыкание, иначе мемоизация не сработает.
 */
export function useRunView<T>(
  derive: (context: RunContext, run: RunStoreState["run"]) => T
): T {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  return useMemo(() => derive(context, run), [derive, context, run]);
}

/** Место в ленте подсвечено, пока к нему идёт переход. */
export function useFeedHighlight(anchor: FeedAnchor): boolean {
  return useRunStore((state) => state.focus?.anchor === anchor);
}
