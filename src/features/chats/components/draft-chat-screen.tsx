"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { ChatView } from "@/features/chats/components/chat-screen";
import { draftTranscript } from "@/features/chats/draft";
import { folderQueries } from "@/features/folders/api";
import { isModelChoice, type ModelChoice } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";
import type { SourceSelection } from "@/features/sources/model";

/** Новый чат с пресетом; без пресета или с удалённым — пресет по умолчанию. */
export function DraftChatScreen() {
  const params = useSearchParams();
  const requested = params.get("preset");
  const text = params.get("text") ?? undefined;
  const folderId = params.get("folder");
  const modelParam = params.get("model");
  const model = isModelChoice(modelParam) ? modelParam : undefined;

  return (
    <Suspense>
      <DraftChat
        requested={requested}
        text={text}
        model={model}
        folderId={folderId}
      />
    </Suspense>
  );
}

function DraftChat({
  requested,
  text,
  model,
  folderId,
}: {
  requested: string | null;
  text: string | undefined;
  model: ModelChoice | undefined;
  folderId: string | null;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const preset = presetOrDefault(presets, requested);
  const known = tree.folders.some((folder) => folder.id === folderId);
  const viewKey = `${requested ?? ""}:${model ?? ""}:${folderId ?? ""}:${text ?? ""}`;

  if (folderId && known) {
    return (
      <DraftInFolder
        presetId={preset.id}
        text={text}
        model={model}
        folderId={folderId}
        viewKey={viewKey}
      />
    );
  }

  return (
    <DraftChatView
      presetId={preset.id}
      text={text}
      model={model}
      viewKey={viewKey}
    />
  );
}

/** Источники нового чата — из настроек выбранной папки. */
function DraftInFolder({
  presetId,
  text,
  model,
  folderId,
  viewKey,
}: {
  presetId: string;
  text: string | undefined;
  model: ModelChoice | undefined;
  folderId: string;
  viewKey: string;
}) {
  const { data: settings } = useSuspenseQuery(folderQueries.settings(folderId));
  return (
    <DraftChatView
      presetId={presetId}
      text={text}
      model={model}
      sources={settings.sources}
      viewKey={viewKey}
    />
  );
}

function DraftChatView({
  presetId,
  text,
  model,
  sources,
  viewKey,
}: {
  presetId: string;
  text: string | undefined;
  model: ModelChoice | undefined;
  sources?: SourceSelection;
  viewKey: string;
}) {
  // Другой адрес — новый чат; удаление пресета чат не сбрасывает.
  return (
    <ChatView
      key={viewKey}
      transcript={draftTranscript(presetId, { text, sources })}
      title="Новый чат"
      model={model}
    />
  );
}
