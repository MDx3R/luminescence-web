import { describe, expect, it } from "vitest";

import { accountMenuItems, accountMenuOpen } from "@/features/profile/account";

describe("меню аккаунта", () => {
  it("на Free предлагает профиль, улучшение тарифа и выход", () => {
    expect(accountMenuItems("free").map((item) => item.label)).toEqual([
      "Профиль",
      "Улучшить тариф",
      "Выйти",
    ]);
  });

  it("скрывает улучшение, когда тариф уже платный", () => {
    expect(accountMenuItems("plus").map((item) => item.id)).toEqual([
      "profile",
      "logout",
    ]);
    expect(accountMenuItems("pro").map((item) => item.id)).toEqual([
      "profile",
      "logout",
    ]);
    expect(accountMenuItems("enterprise").map((item) => item.id)).toEqual([
      "profile",
      "logout",
    ]);
  });

  it("открывается повторным нажатием и закрывается", () => {
    expect(accountMenuOpen(false, "toggle")).toBe(true);
    expect(accountMenuOpen(true, "toggle")).toBe(false);
    expect(accountMenuOpen(true, "close")).toBe(false);
  });
});
