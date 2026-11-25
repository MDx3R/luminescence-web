import { describe, expect, it } from "vitest";

import {
  applyChoice,
  savedName,
  toggleNotice,
  type ProfileSettings,
} from "@/features/profile/model";

const settings: ProfileSettings = {
  lang: "Русский",
  theme: "Светлая",
  model: "Auto",
  where: "Без папки",
  notifyWait: true,
  notifyDone: false,
  labels: {
    lang: "Язык интерфейса",
    theme: "Тема",
    model: "Модель по умолчанию",
    where: "Новые чаты",
  },
  choices: {
    lang: ["Русский", "English"],
    theme: ["Светлая", "Как в системе"],
    model: ["Auto"],
    where: ["Без папки", "Последняя папка"],
  },
  notices: [{ key: "notifyWait", label: "Уведомлять, когда агент ждёт" }],
};

describe("правила профиля", () => {
  it("сохраняет имя без краевых пробелов и отвергает пустое", () => {
    expect(savedName("  Анна  ")).toBe("Анна");
    expect(savedName("   ")).toBeNull();
    expect(savedName("")).toBeNull();
  });

  it("меняет один список и не принимает чужое значение", () => {
    const next = applyChoice(settings, "lang", "English");
    expect(next.lang).toBe("English");
    expect(next.theme).toBe("Светлая");
    expect(applyChoice(settings, "lang", "Deutsch")).toBe(settings);
  });

  it("переключает одно уведомление", () => {
    const next = toggleNotice(settings, "notifyWait");
    expect(next.notifyWait).toBe(false);
    expect(next.notifyDone).toBe(false);
  });
});
