import { Globe, Lightbulb, PenLine, Shuffle } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

import { SourcesIcon } from "@/components/icons";
import type { AnswerStepKind } from "@/features/chats/model";

type StepStyle = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Цвет иконки и заголовка инструмента. */
  text: string;
  /** Подложка иконки в карте запроса. */
  tile: string;
  /** Метка вида шага в свёрнутом блоке рассуждений. */
  swatch: string;
  /** Обводка иконки выполняющегося шага. */
  ring: string;
};

export const STEP_STYLE: Record<AnswerStepKind, StepStyle> = {
  route: {
    icon: Shuffle,
    text: "text-muted-foreground",
    tile: "bg-separator",
    swatch: "bg-muted-foreground",
    ring: "ring-muted-foreground",
  },
  reasoning: {
    icon: Lightbulb,
    text: "text-accent",
    tile: "bg-accent-soft",
    swatch: "bg-accent",
    ring: "ring-accent",
  },
  sources: {
    icon: SourcesIcon,
    text: "text-source",
    tile: "bg-source-soft",
    swatch: "bg-source",
    ring: "ring-source",
  },
  web: {
    icon: Globe,
    text: "text-tool",
    tile: "bg-tool-soft",
    swatch: "bg-tool",
    ring: "ring-tool",
  },
  answer: {
    icon: PenLine,
    text: "text-success",
    tile: "bg-success-soft",
    swatch: "bg-success",
    ring: "ring-success",
  },
};
