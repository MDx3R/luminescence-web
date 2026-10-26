import type { AvatarColor } from "@/features/graphs/model";

/** Пресет ассистента: начальная конфигурация агента для чатов и графов. */
export type Preset = {
  id: string;
  name: string;
  role: string;
  initial: string;
  avatar: AvatarColor;
  category: string;
  model: string;
  /** Пресет по умолчанию для новых чатов. */
  isDefault?: boolean;
  /** Опубликован в библиотеке. */
  published?: "public" | "link";
};
