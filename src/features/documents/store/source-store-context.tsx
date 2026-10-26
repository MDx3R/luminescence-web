"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";

import type { SourceVersion } from "@/features/documents/model";
import {
  type SourceScreenState,
  type SourceStore,
  createSourceStore,
} from "@/features/documents/store/source-store";

const SourceStoreContext = createContext<SourceStore | null>(null);

/** Версии и несохранённые правки источника, пока он открыт. */
export function SourceStoreProvider({
  versions,
  children,
}: {
  versions: SourceVersion[];
  children: ReactNode;
}) {
  const [store] = useState(() => createSourceStore(versions));
  return (
    <SourceStoreContext.Provider value={store}>
      {children}
    </SourceStoreContext.Provider>
  );
}

export function useSourceStore<T>(
  selector: (state: SourceScreenState) => T
): T {
  const store = useContext(SourceStoreContext);
  if (!store) {
    throw new Error("useSourceStore must be used inside SourceStoreProvider");
  }
  return useStore(store, selector);
}
