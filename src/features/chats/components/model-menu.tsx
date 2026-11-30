"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import {
  getModelOption,
  isModelChoice,
  MODEL_OPTIONS,
} from "@/features/models/catalog";
import { ModelQuickMenu } from "@/features/models/components/model-picker";
import { cn } from "@/lib/utils";

/** Модель следующих ответов. Уже данные ответы помнят свою модель. */
export function ModelMenu() {
  const model = useChatStore((state) => state.assistant.model);
  const updateAssistant = useChatStore((state) => state.updateAssistant);
  const openPanel = useChatStore((state) => state.openPanel);
  const [open, setOpen] = useState(false);

  const quickItems = MODEL_OPTIONS.filter((o) => o.id !== "auto").map(
    (option) => ({
      id: option.id,
      providerLetter: option.id.startsWith("gpt") ? "O" : "A",
      providerTone: option.id.startsWith("gpt")
        ? ("openai" as const)
        : ("anthropic" as const),
      name: option.name,
      description: option.description,
      selected: model === option.id,
    })
  );

  return (
    <Menu open={open} onOpenChange={setOpen}>
      {/* Короткое имя модели не сжимается: уступают чипы источников и пресета. */}
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={`Модель ответа: ${getModelOption(model).shortName}`}
        tooltip="Модель ответа"
        className={cn(
          "shrink-0 rounded-full font-medium",
          model === "auto" ? "text-accent-ink" : "text-ink"
        )}
      >
        {model === "auto" && <Icon name="quick-actions" size="md" />}
        <span>{getModelOption(model).shortName}</span>
        <Icon
          name="chevron-down"
          size="sm"
          className="text-subtle"
          aria-hidden
        />
      </ComposerChip>
      {/* Меню привязано к своей кнопке, а не к полю ввода: оно короткое и
          стоит у правого края, где и нажата кнопка. */}
      <MenuContent
        aria-label="Модель ответа"
        side="top"
        align="end"
        className="w-[var(--sidebar-w)] border-0 bg-transparent p-0 shadow-none"
      >
        <ModelQuickMenu
          selectedId={model}
          items={quickItems}
          onSelect={(value) => {
            if (isModelChoice(value)) updateAssistant({ model: value });
            setOpen(false);
          }}
          onConfigure={() => {
            setOpen(false);
            openPanel("model");
          }}
        />
      </MenuContent>
    </Menu>
  );
}
