import type { ChatTranscript } from "@/features/chats/model";

/** Где используется пресет: чаты, начатые с ним. */
export type PresetUsage = {
  chatIds: string[];
};

export function presetUsage(
  presetId: string,
  transcripts: ChatTranscript[]
): PresetUsage {
  return {
    chatIds: transcripts
      .filter((transcript) => transcript.presetId === presetId)
      .map((transcript) => transcript.chatId),
  };
}
