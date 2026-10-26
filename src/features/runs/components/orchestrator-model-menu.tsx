"use client";

import { ChevronDown } from "lucide-react";
import { Fragment } from "react";

import { AutoModelIcon } from "@/components/icons";
import {
  Menu,
  MenuCaption,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import {
  MODEL_OPTIONS,
  getModelOption,
  isModelChoice,
} from "@/features/models/catalog";
import { useRunStore } from "@/features/runs/store/run-store-context";

/**
 * Модель оркестратора в этом чате. По умолчанию — из настроек графа;
 * выбор действует для следующих сообщений. Агенты графа работают на своих
 * моделях.
 */
export function OrchestratorModelMenu() {
  const model = useRunStore((state) => state.model);
  const graphModel = useRunStore(
    (state) => state.context.chat.orchestrator.model
  );
  const setModel = useRunStore((state) => state.setModel);
  const graphName = getModelOption(graphModel).shortName;
  const changed = model !== graphModel;
  const tooltip = changed
    ? `Модель оркестратора · изменена в этом чате, в графе ${graphName}`
    : "Модель оркестратора · из настроек графа";

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`${tooltip}: ${getModelOption(model).shortName}`}
        tooltip={tooltip}
        className="shrink-0 font-medium text-foreground"
      >
        {model === "auto" && <AutoModelIcon className="size-3.5 text-accent" />}
        <span>{getModelOption(model).shortName}</span>
        {changed && (
          <span aria-hidden className="size-1.5 rounded-full bg-warning" />
        )}
        <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
      </ComposerChip>
      <MenuContent
        aria-label="Модель оркестратора"
        side="top"
        align="end"
        className="w-[310px]"
      >
        <MenuCaption className="text-meta leading-[1.45] text-subtle-foreground">
          Модель оркестратора в этом чате. По умолчанию — из настроек графа:{" "}
          {graphName}
        </MenuCaption>
        <MenuRadioGroup
          value={model}
          onValueChange={(value) => {
            if (isModelChoice(value)) setModel(value);
          }}
        >
          {MODEL_OPTIONS.map((option) => (
            <Fragment key={option.id}>
              <MenuRadioItem
                value={option.id}
                className="items-start py-[7px]"
                indicatorClassName="pt-0.5"
              >
                <span className="flex flex-1 flex-col gap-px">
                  <span className="flex items-center gap-1.5">
                    <span className="font-medium">{option.name}</span>
                    {option.id === graphModel && (
                      <span className="rounded-lg bg-separator px-1.5 text-micro whitespace-nowrap text-muted-foreground">
                        из настроек графа
                      </span>
                    )}
                  </span>
                  <span className="text-meta text-subtle-foreground">
                    {option.description}
                  </span>
                </span>
              </MenuRadioItem>
              {option.id === "auto" && <MenuSeparator />}
            </Fragment>
          ))}
        </MenuRadioGroup>
        <p className="mt-1 border-t border-hover px-2 pt-1.5 pb-[3px] text-meta text-subtle-foreground">
          Агенты графа работают на своих моделях
        </p>
      </MenuContent>
    </Menu>
  );
}
