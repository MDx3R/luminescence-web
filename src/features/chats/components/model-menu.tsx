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
import { composerChipClassName } from "@/features/chats/components/composer-chip";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import {
  getModelOption,
  isModelChoice,
  MODEL_OPTIONS,
} from "@/features/models/catalog";
import { cn } from "@/lib/utils";

/** Модель следующих ответов. Уже данные ответы помнят свою модель. */
export function ModelMenu() {
  const model = useChatStore((state) => state.assistant.model);
  const updateAssistant = useChatStore((state) => state.updateAssistant);

  return (
    <Menu>
      <MenuTrigger
        aria-label={`Модель ответа: ${getModelOption(model).name}`}
        className={cn(composerChipClassName, "font-medium text-foreground")}
      >
        {model === "auto" && <AutoModelIcon className="size-3.5 text-accent" />}
        {getModelOption(model).shortName}
        <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
      </MenuTrigger>
      <MenuContent aria-label="Модель ответа" className="w-[300px]">
        <MenuRadioGroup
          value={model}
          onValueChange={(value) => {
            if (isModelChoice(value)) updateAssistant({ model: value });
          }}
        >
          {MODEL_OPTIONS.map((option) => (
            <Fragment key={option.id}>
              <MenuRadioItem value={option.id} className="items-start py-[7px]">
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
