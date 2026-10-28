/** Цвет аватара: основной цвет и светлая подложка под букву. */
export type AvatarColor = { color: string; tint: string };

/** Аватар без своего цвета: пустой агент или пресет. */
export const NEUTRAL_AVATAR: AvatarColor = {
  color: "#66645E",
  tint: "#EFEDE6",
};

/** Палитра аватаров агентов и пресетов; название озвучивается в выборе цвета. */
export const AVATAR_PALETTE: readonly { label: string; avatar: AvatarColor }[] =
  [
    { label: "Индиго", avatar: { color: "#5B5BD6", tint: "#EEEEFB" } },
    { label: "Фиолетовый", avatar: { color: "#7C4DDB", tint: "#F2ECFC" } },
    { label: "Синий", avatar: { color: "#3D63DD", tint: "#EAF0FC" } },
    { label: "Пурпурный", avatar: { color: "#A23FC0", tint: "#F8EDFB" } },
    { label: "Сапфировый", avatar: { color: "#4B5BB8", tint: "#EDEFF9" } },
    { label: "Бирюзовый", avatar: { color: "#0F8A7E", tint: "#E3F3F1" } },
  ];
