"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";

import {
  type DocumentScreenState,
  type DocumentStore,
  type DocumentStoreInit,
  createDocumentStore,
} from "@/features/documents/store/document-store";

const DocumentStoreContext = createContext<DocumentStore | null>(null);

/** Стор экрана документа или источника живёт, пока экран открыт. */
export function DocumentStoreProvider({
  init,
  children,
}: {
  init: DocumentStoreInit;
  children: ReactNode;
}) {
  const [store] = useState(() => createDocumentStore(init));
  return (
    <DocumentStoreContext.Provider value={store}>
      {children}
    </DocumentStoreContext.Provider>
  );
}

export function useDocumentStore<T>(
  selector: (state: DocumentScreenState) => T
): T {
  const store = useContext(DocumentStoreContext);
  if (!store) {
    throw new Error(
      "useDocumentStore must be used inside DocumentStoreProvider"
    );
  }
  return useStore(store, selector);
}
