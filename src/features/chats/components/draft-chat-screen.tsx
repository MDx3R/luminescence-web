"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { ChatView } from "@/features/chats/components/chat-screen";
import { draftTranscript } from "@/features/chats/draft";
import { folderQueries } from "@/features/folders/api";
import { NO_FOLDER_NAME } from "@/features/home/model";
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
  const folder = tree.folders.find((candidate) => candidate.id === folderId);
  const folderName = folder?.name ?? NO_FOLDER_NAME;
  const viewKey = `${requested ?? ""}:${model ?? ""}:${folderId ?? ""}:${text ?? ""}`;

  if (folder) {
    return (
      <DraftInFolder
        presetId={preset.id}
        text={text}
        model={model}
        folderId={folder.id}
        folderName={folderName}
        viewKey={viewKey}
      />
    );
  }

  return (
    <DraftChatView
      presetId={preset.id}
      text={text}
      model={model}
      folderName={folderName}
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
  folderName,
  viewKey,
}: {
  presetId: string;
  text: string | undefined;
  model: ModelChoice | undefined;
  folderId: string;
  folderName: string;
  viewKey: string;
}) {
  const { data: settings } = useSuspenseQuery(folderQueries.settings(folderId));
  return (
    <DraftChatView
      presetId={presetId}
      text={text}
      model={model}
      sources={settings.sources}
      folderName={folderName}
      viewKey={viewKey}
    />
  );
}

function DraftChatView({
  presetId,
  text,
  model,
  sources,
  folderName,
  viewKey,
}: {
  presetId: string;
  text: string | undefined;
  model: ModelChoice | undefined;
  sources?: SourceSelection;
  folderName: string;
  viewKey: string;
}) {
  // Другой адрес — новый чат; удаление пресета чат не сбрасывает.
  return (
    <ChatView
      key={viewKey}
      transcript={draftTranscript(presetId, { text, sources, model })}
      title="Новый чат"
      model={model}
      folderName={folderName}
    />
  );
}
