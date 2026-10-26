"use client";

import { ChevronDown } from "lucide-react";
import { Fragment } from "react";

import { AutoModelIcon } from "@/components/icons";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import {
  getModelOption,
  isModelChoice,
  MODEL_OPTIONS,
} from "@/features/models/catalog";

/** Модель следующих ответов. Уже данные ответы помнят свою модель. */
export function ModelMenu() {
  const model = useChatStore((state) => state.assistant.model);
  const updateAssistant = useChatStore((state) => state.updateAssistant);

  return (
    <Menu>
      {/* Короткое имя модели не сжимается: уступают чипы источников и пресета. */}
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Модель ответа: ${getModelOption(model).shortName}`}
        tooltip="Модель ответа"
        className="shrink-0 font-medium text-foreground"
      >
        {model === "auto" && <AutoModelIcon className="size-3.5 text-accent" />}
        <span>{getModelOption(model).shortName}</span>
        <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
      </ComposerChip>
      {/* Меню привязано к своей кнопке, а не к полю ввода: оно короткое и
          стоит у правого края, где и нажата кнопка. */}
      <MenuContent
        aria-label="Модель ответа"
        side="top"
        align="end"
        className="w-[300px]"
      >
        <MenuRadioGroup
          value={model}
          onValueChange={(value) => {
            if (isModelChoice(value)) updateAssistant({ model: value });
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
                  <span className="font-medium">{option.name}</span>
                  <span className="text-meta text-subtle-foreground">
                    {option.description}
                  </span>
                </span>
              </MenuRadioItem>
              {option.id === "auto" && <MenuSeparator />}
            </Fragment>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
