import { describe, expect, it } from "vitest";

import {
  PROFILE_ACCOUNT,
  PROFILE_SETTINGS,
} from "@/entities/account/api/mocks/account";
import {
  accountMenuItems,
  accountMenuOpen,
  accountWithAvatar,
  accountWithName,
  accountWithPlan,
  applyChoice,
  savedName,
  toggleNotice,
} from "@/entities/account/model/account";
import { createPaymentRecord } from "@/entities/account/model/tariff";
import { getNow } from "@/shared/lib/clock";

describe("account model and cache updates", () => {
  it("shows upgrade menu item only on Free plan", () => {
    expect(accountMenuItems("free").map((item) => item.id)).toEqual([
      "profile",
      "upgrade",
      "logout",
    ]);
    expect(accountMenuItems("pro").map((item) => item.id)).toEqual([
      "profile",
      "logout",
    ]);
    expect(accountMenuOpen(false, "toggle")).toBe(true);
    expect(accountMenuOpen(true, "toggle")).toBe(false);
    expect(accountMenuOpen(true, "close")).toBe(false);
  });

  it("trims non-empty names and rejects blank drafts", () => {
    expect(savedName("  Анна  ")).toBe("Анна");
    expect(savedName("   ")).toBeNull();
    expect(accountWithName(PROFILE_ACCOUNT, "   ").name).toBe(
      PROFILE_ACCOUNT.name
    );
    expect(accountWithName(PROFILE_ACCOUNT, "  Анна  ").name).toBe("Анна");
  });

  it("updates avatar, plan and prepends payment history immutably", () => {
    const withAvatar = accountWithAvatar(PROFILE_ACCOUNT, {
      kind: "emoji",
      emoji: "🚀",
      emojiPicked: true,
    });
    expect(withAvatar.avatar.kind).toBe("emoji");
    expect(withAvatar.avatar.emoji).toBe("🚀");
    expect(PROFILE_ACCOUNT.avatar.kind).toBe("letter");

    const payment = createPaymentRecord("pro", "month", getNow(), "pay-1");
    const upgraded = accountWithPlan(PROFILE_ACCOUNT, "pro", payment);
    expect(upgraded.plan).toBe("pro");
    expect(upgraded.payments).toEqual([payment]);
    expect(upgraded.renewal).toContain("1 990 ₽");
    expect(PROFILE_ACCOUNT.plan).toBe("free");
  });

  it("validates settings choices and toggles notification switches", () => {
    const updated = applyChoice(PROFILE_SETTINGS, "model", "Claude Opus 5.5");
    expect(updated.model).toBe("Claude Opus 5.5");

    const ignored = applyChoice(PROFILE_SETTINGS, "model", "Unknown Model");
    expect(ignored).toBe(PROFILE_SETTINGS);

    const toggled = toggleNotice(PROFILE_SETTINGS, "notifyWait");
    expect(toggled.notifyWait).toBe(false);
    expect(PROFILE_SETTINGS.notifyWait).toBe(true);
  });
});
