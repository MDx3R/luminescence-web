"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { ChatSettingsPanel } from "@/components/ui/panel";
import { orchestratorName } from "@/features/chats/assistant";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";

/**
 * Настройки чата. Использует общий компонент ChatSettingsPanel.
 */
export function ChatPanel() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const updateAssistant = useChatStore((state) => state.updateAssistant);
  const togglePanel = useChatStore((state) => state.togglePanel);
  const preset = presetOrDefault(presets, assistant.presetId);

  return (
    <ChatSettingsPanel
      orchestratorName={orchestratorName(preset)}
      roleLabel={preset.role}
      autoModel={assistant.model === "auto"}
      onAutoModelChange={(checked) =>
        updateAssistant({ model: checked ? "auto" : "sonnet-5.5" })
      }
      reasoningDepth={
        assistant.model === "auto" ? "auto" : assistant.reasoning
      }
      onReasoningDepthChange={(reasoning) => {
        if (reasoning !== "auto") updateAssistant({ reasoning });
      }}
      contextStrategy={
        assistant.context === "sliding-window" ? "window" : "summarize"
      }
      onContextStrategyChange={(strategy) =>
        updateAssistant({
          context: strategy === "window" ? "sliding-window" : "summarize",
        })
      }
      onClose={togglePanel}
    />
  );
}
