"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { ComposerTextarea } from "@/features/chats/components/composer-controls";
import { draftChatHref } from "@/features/chats/draft";
import { folderQueries } from "@/features/folders/api";
import {
  HomeChevronIcon,
  HomeSendIcon,
  HomeSparkIcon,
} from "@/features/home/components/home-icons";
import { canSend } from "@/features/home/feed";
import {
  HOME_FOLDERS,
  NO_FOLDER_NAME,
  NO_FOLDER_TILE,
} from "@/features/home/model";
import {
  MODEL_OPTIONS,
  getModelOption,
  isModelChoice,
  type ModelChoice,
} from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";
import { presetOrDefault } from "@/features/presets/model";
import { cn } from "@/lib/utils";

const NO_FOLDER = "none";

/**
 * Поле «С чего начнём?»: папка, пресет и модель уходят в новый чат.
 * Пустой текст не отправляется.
 */
export function HomeComposer() {
  const router = useRouter();
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const [draft, setDraft] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [model, setModel] = useState<ModelChoice | null>(null);

  const preset = presetOrDefault(presets, presetId);
  const chosenModel = model ?? preset.model;
  const ready = canSend(draft);

  function submit() {
    const text = draft.trim();
    if (!text) return;
    router.push(
      draftChatHref(preset.id, {
        model: chosenModel,
        text,
        folderId: folderId ?? undefined,
      })
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="rounded-[14px] border border-input bg-surface shadow-[0_1px_3px_rgb(31_30_29/0.12)]"
    >
      <label className="block px-3.5 pt-3 pb-1">
        <span className="sr-only">Сообщение агенту</span>
        <ComposerTextarea
          value={draft}
          onValueChange={setDraft}
          onSubmit={submit}
          autoFocus
          placeholder="С чего начнём? # — документ или источник"
          className="text-[14px] leading-[1.5] placeholder:text-edge"
        />
      </label>
      <div className="flex items-center gap-1 px-2 pt-1 pb-2">
        <FolderMenu
          folderId={folderId}
          folders={tree.folders}
          onSelect={setFolderId}
        />
        <div className="flex-1" />
        <Menu>
          <ComposerChip
            render={<MenuTrigger type="button" />}
            aria-label={`Оркестратор: ${orchestratorLabel(preset)}`}
            tooltip="Оркестратор"
            className="max-w-[220px] gap-1.5 rounded-full pl-[5px] text-label text-foreground"
          >
            <EntityAvatar
              size="2xs"
              initial={preset.isDefault ? "У" : preset.initial}
              color={
                preset.isDefault ? "var(--color-accent)" : preset.avatar.color
              }
              tint={
                preset.isDefault
                  ? "var(--color-accent-tint)"
                  : preset.avatar.tint
              }
            />
            <span className="truncate">{orchestratorLabel(preset)}</span>
            <HomeChevronIcon className="size-3 text-subtle-foreground" />
          </ComposerChip>
          <MenuContent
            side="bottom"
            align="end"
            aria-label="Пресет ассистента"
            className="w-80 rounded-xl"
          >
            <PresetRadioItems
              value={preset.id}
              onSelect={(next) => {
                setPresetId(next.id);
                setModel(null);
              }}
            />
          </MenuContent>
        </Menu>
        <ModelMenu model={chosenModel} onSelect={setModel} />
        <SendButton ready={ready} />
      </div>
    </form>
  );
}

function orchestratorLabel(preset: { isDefault?: boolean; name: string }) {
  return preset.isDefault ? "Универсальный" : preset.name;
}

function FolderMenu({
  folderId,
  folders,
  onSelect,
}: {
  folderId: string | null;
  folders: { id: string; name: string }[];
  onSelect: (folderId: string | null) => void;
}) {
  const options = HOME_FOLDERS.flatMap((item) => {
    const folder = folders.find((candidate) => candidate.id === item.id);
    return folder ? [{ ...item, name: folder.name }] : [];
  });
  const selected = options.find((folder) => folder.id === folderId);
  const name = selected?.name ?? NO_FOLDER_NAME;
  const tile = selected?.tile ?? NO_FOLDER_TILE;

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger type="button" />}
        aria-label={`Где создать чат: ${name}`}
        tooltip="Где создать чат"
        className="max-w-[220px] gap-1.5 rounded-full pl-1 text-label text-foreground"
      >
        <FolderTile name={name} tile={tile} />
        <span className="truncate">{name}</span>
        <HomeChevronIcon className="size-3 text-subtle-foreground" />
      </ComposerChip>
      <MenuContent
        side="bottom"
        align="start"
        aria-label="Где создать чат"
        className="w-60 rounded-xl"
      >
        <MenuRadioGroup
          value={folderId ?? NO_FOLDER}
          onValueChange={(value) =>
            onSelect(value === NO_FOLDER ? null : value)
          }
        >
          <FolderOption
            name={NO_FOLDER_NAME}
            tile={NO_FOLDER_TILE}
            value={NO_FOLDER}
          />
          {options.map((folder) => (
            <FolderOption
              key={folder.id}
              value={folder.id}
              name={folder.name}
              tile={folder.tile}
            />
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

function FolderOption({
  value,
  name,
  tile,
}: {
  value: string;
  name: string;
  tile: string;
}) {
  return (
    <MenuRadioItem value={value}>
      <FolderTile name={name} tile={tile} menu />
      <span className="min-w-0 flex-1 truncate">{name}</span>
    </MenuRadioItem>
  );
}

/** Плитка папки: первая буква на паре токенов. У «Без папки» это «Б». */
function FolderTile({
  name,
  tile,
  menu = false,
}: {
  name: string;
  tile: string;
  menu?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold",
        menu
          ? "size-[18px] rounded-sm text-[10px]"
          : "size-4 rounded text-[9.5px]",
        tile
      )}
    >
      {name.charAt(0)}
    </span>
  );
}

function ModelMenu({
  model,
  onSelect,
}: {
  model: ModelChoice;
  onSelect: (model: ModelChoice) => void;
}) {
  const option = getModelOption(model);
  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger type="button" />}
        aria-label={`Модель: ${option.shortName}`}
        tooltip="Модель"
        className="shrink-0 rounded-full text-label text-link"
      >
        {model === "auto" && <HomeSparkIcon className="size-4" />}
        <span>{option.shortName}</span>
        <HomeChevronIcon className="size-3 text-subtle-foreground" />
      </ComposerChip>
      <MenuContent
        aria-label="Модель ответа"
        side="bottom"
        align="end"
        className="w-[300px] rounded-xl"
      >
        <MenuRadioGroup
          value={model}
          onValueChange={(value) => {
            if (isModelChoice(value)) onSelect(value);
          }}
        >
          {MODEL_OPTIONS.map((item) => (
            <Fragment key={item.id}>
              <MenuRadioItem value={item.id} className="items-start py-[7px]">
                <span className="flex flex-1 flex-col gap-px">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-meta text-subtle-foreground">
                    {item.description}
                  </span>
                </span>
              </MenuRadioItem>
              {item.id === "auto" && <MenuSeparator />}
            </Fragment>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

function SendButton({ ready }: { ready: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="submit"
        disabled={!ready}
        aria-label="Отправить"
        className={cn(
          "ml-1 inline-flex size-[30px] items-center justify-center rounded-full text-background",
          ready
            ? "cursor-pointer bg-foreground hover:bg-foreground/85"
            : "cursor-default bg-checkbox"
        )}
      >
        <HomeSendIcon className="size-4" />
      </TooltipTrigger>
      <TooltipContent side="top" className="flex items-center gap-1.5">
        Отправить
        <kbd className="inline-flex h-5 items-center rounded-full bg-white/15 px-2 font-sans text-meta font-medium text-background">
          Enter
        </kbd>
      </TooltipContent>
    </Tooltip>
  );
}
