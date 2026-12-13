import { beforeEach, describe, expect, it } from "vitest";

import { useProfileSettingsStore } from "./store";

describe("profile-settings store", () => {
  beforeEach(() => {
    useProfileSettingsStore.getState().reset();
  });

  it("switches statistics period", () => {
    const store = useProfileSettingsStore.getState();

    expect(store.period).toBe("days");

    store.setPeriod("months");
    expect(useProfileSettingsStore.getState().period).toBe("months");
  });

  it("handles tariff plans modal, yearly 20% billing toggle, and payment step", () => {
    const store = useProfileSettingsStore.getState();

    store.openPlansModal();
    expect(useProfileSettingsStore.getState().tariff).toEqual({
      open: true,
      step: "plans",
      billing: "month",
      payFor: null,
    });

    store.setBillingCycle("year");
    store.selectTariffPlan("pro");
    expect(useProfileSettingsStore.getState().tariff).toEqual({
      open: true,
      step: "pay",
      billing: "year",
      payFor: "pro",
    });

    store.goBackToPlans();
    expect(useProfileSettingsStore.getState().tariff).toMatchObject({
      open: true,
      step: "plans",
      billing: "year",
      payFor: null,
    });

    store.selectTariffPlan("plus");
    const confirmed = store.confirmSelectedTariff();
    expect(confirmed).toBe("plus");
    expect(useProfileSettingsStore.getState().tariff).toEqual({
      open: false,
      step: "plans",
      billing: "year",
      payFor: null,
    });
  });

  it("does not enter payment step for enterprise plan", () => {
    const store = useProfileSettingsStore.getState();
    store.openPlansModal();
    store.selectTariffPlan("enterprise");

    expect(useProfileSettingsStore.getState().tariff).toMatchObject({
      open: true,
      step: "plans",
      payFor: null,
    });
  });

  it("manages payments modal, avatar picker, and inline name draft", () => {
    const store = useProfileSettingsStore.getState();

    store.setPaymentsModalOpen(true);
    store.setAvatarPickerOpen(true);
    store.startEditingName("Дмитрий");
    store.setNameDraft("Дмитрий К.");

    expect(useProfileSettingsStore.getState()).toMatchObject({
      paymentsModalOpen: true,
      avatarPickerOpen: true,
      editingName: true,
      nameDraft: "Дмитрий К.",
    });

    store.cancelEditingName();
    expect(useProfileSettingsStore.getState()).toMatchObject({
      editingName: false,
      nameDraft: "",
    });
  });
});
