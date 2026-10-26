"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { useStore } from "zustand";

import type { ChatTranscript } from "@/features/chats/model";
import {
  type ChatState,
  type ChatStore,
  createChatStore,
} from "@/features/chats/store/chat-store";
import type { Preset } from "@/features/presets/model";

const ChatStoreContext = createContext<ChatStore | null>(null);

/** Стор чата живёт, пока чат открыт: у каждого чата свой. */
export function ChatStoreProvider({
  transcript,
  preset,
  children,
}: {
  transcript: ChatTranscript;
  preset: Preset;
  children: ReactNode;
}) {
  const [store] = useState(() => createChatStore(transcript, preset));
  return (
    <ChatStoreContext.Provider value={store}>
      {children}
    </ChatStoreContext.Provider>
  );
}

export function useChatStore<T>(selector: (state: ChatState) => T): T {
  const store = useContext(ChatStoreContext);
  if (!store) {
    throw new Error("useChatStore must be used inside ChatStoreProvider");
  }
  return useStore(store, selector);
}
