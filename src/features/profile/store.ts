"use client";

import { create } from "zustand";

import type { SettingKey } from "@/features/profile/model";
import type { ProfilePeriod } from "@/features/profile/statistics";
import {
  INITIAL_TARIFF,
  type Billing,
  type PlanId,
  type TariffState,
  backToPlans,
  chooseTariff,
  closeTariffPopup,
  openTariffPopup,
  switchBilling,
} from "@/features/profile/tariff";

type ProfileUiState = {
  editing: boolean;
  draftName: string;
  openSetting: SettingKey | null;
  period: ProfilePeriod;
  tariff: TariffState;
  beginRename: (name: string) => void;
  setDraftName: (name: string) => void;
  cancelRename: () => void;
  finishRename: () => void;
  toggleSetting: (key: SettingKey) => void;
  closeSetting: () => void;
  setPeriod: (period: ProfilePeriod) => void;
  openTariffs: () => void;
  closeTariffs: () => void;
  switchBilling: (billing: Billing) => void;
  chooseTariff: (plan: PlanId) => void;
  backToPlans: () => void;
  replaceTariff: (tariff: TariffState) => void;
};

/** Черновик имени, открытые списки, период графиков и шаг окна тарифов. */
export const useProfileStore = create<ProfileUiState>()((set) => ({
  editing: false,
  draftName: "",
  openSetting: null,
  period: "days",
  tariff: INITIAL_TARIFF,
  beginRename: (name) =>
    set({ editing: true, draftName: name, openSetting: null }),
  setDraftName: (draftName) => set({ draftName }),
  cancelRename: () => set({ editing: false, draftName: "" }),
  finishRename: () => set({ editing: false, draftName: "" }),
  toggleSetting: (key) =>
    set((state) => ({
      openSetting: state.openSetting === key ? null : key,
      editing: false,
    })),
  closeSetting: () => set({ openSetting: null }),
  setPeriod: (period) => set({ period }),
  openTariffs: () =>
    set((state) => ({
      tariff: openTariffPopup(state.tariff),
      openSetting: null,
    })),
  closeTariffs: () =>
    set((state) => ({ tariff: closeTariffPopup(state.tariff) })),
  switchBilling: (billing) =>
    set((state) => ({ tariff: switchBilling(state.tariff, billing) })),
  chooseTariff: (plan) =>
    set((state) => ({ tariff: chooseTariff(state.tariff, plan) })),
  backToPlans: () => set((state) => ({ tariff: backToPlans(state.tariff) })),
  replaceTariff: (tariff) => set({ tariff }),
}));
