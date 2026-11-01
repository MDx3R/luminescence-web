"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { ChatView } from "@/features/chats/components/chat-screen";
import { draftTranscript } from "@/features/chats/draft";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";

/** Новый чат с пресетом; без пресета или с удалённым — пресет по умолчанию. */
export function DraftChatScreen() {
  const requested = useSearchParams().get("preset");
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presetOrDefault(presets, requested);

  // Другой пресет в адресе — новый чат; удаление пресета чат не сбрасывает.
  return (
    <ChatView
      key={requested}
      transcript={draftTranscript(preset.id)}
      title="Новый чат"
    />
  );
}
