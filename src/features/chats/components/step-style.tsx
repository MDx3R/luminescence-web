import type { IconName } from "@/components/icon";
import type { StepVisual } from "@/features/chats/answer";

type StepStyle = {
  icon: IconName;
  /** Цвет значка на круге. */
  text: string;
  /** Подложка круга. */
  tile: string;
};

/** Тона шагов из токенов: рассуждение фиолетовое, источники синие, ответ зелёный. */
export const STEP_STYLE: Record<StepVisual, StepStyle> = {
  route: {
    icon: "route",
    text: "text-muted-foreground",
    tile: "bg-separator",
  },
  reasoning: {
    icon: "lightbulb",
    text: "text-link",
    tile: "bg-accent-tint",
  },
  sources: {
    icon: "sources",
    text: "text-label-blue",
    tile: "bg-label-blue-soft",
  },
  web: {
    icon: "globe",
    text: "text-info",
    tile: "bg-info-tint",
  },
  page: {
    icon: "document",
    text: "text-info",
    tile: "bg-info-tint",
  },
  answer: {
    icon: "align-left",
    text: "text-success",
    tile: "bg-success-soft",
  },
};
