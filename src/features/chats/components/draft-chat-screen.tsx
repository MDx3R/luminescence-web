"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { ChatView } from "@/features/chats/components/chat-screen";
import { draftTranscript } from "@/features/chats/draft";
import { presetQueries } from "@/features/presets/api";

/** Новый чат с пресетом; без пресета или с удалённым — пресет по умолчанию. */
export function DraftChatScreen() {
  const requested = useSearchParams().get("preset");
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset =
    presets.find((candidate) => candidate.id === requested) ??
    presets.find((candidate) => candidate.isDefault);
  if (!preset) throw new Error("Нет пресета по умолчанию");

  // Другой пресет в том же адресе — новый чат, а не прежний.
  return (
    <ChatView
      key={preset.id}
      transcript={draftTranscript(preset.id)}
      title="Новый чат"
    />
  );
}
