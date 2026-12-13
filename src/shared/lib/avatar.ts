/** Цвет аватара: основной цвет и светлая подложка под букву. */
export type AvatarColor = { color: string; tint: string };

/** Аватар без своего цвета: пустой агент или пресет. */
export const NEUTRAL_AVATAR: AvatarColor = {
  color: "var(--muted)",
  tint: "var(--hover)",
};

/** Палитра аватаров агентов и пресетов; название озвучивается в выборе цвета. */
export const AVATAR_PALETTE: readonly { label: string; avatar: AvatarColor }[] =
  [
    {
      label: "Индиго",
      avatar: { color: "var(--accent)", tint: "var(--accent-tint)" },
    },
    {
      label: "Фиолетовый",
      avatar: { color: "var(--tag)", tint: "var(--tag-tint)" },
    },
    {
      label: "Синий",
      avatar: { color: "var(--info)", tint: "var(--info-tint)" },
    },
    {
      label: "Пурпурный",
      avatar: { color: "var(--rose)", tint: "var(--rose-tint)" },
    },
    {
      label: "Сапфировый",
      avatar: { color: "var(--cite)", tint: "var(--cite-tint)" },
    },
    {
      label: "Бирюзовый",
      avatar: { color: "var(--teal)", tint: "var(--teal-tint)" },
    },
  ];
