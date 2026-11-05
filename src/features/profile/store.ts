"use client";

import { create } from "zustand";

import { INITIAL_AVATAR, type ProfileAvatar } from "@/features/profile/avatar";
import {
  INITIAL_TARIFF,
  type Billing,
  type PlanId,
  type TariffState,
  backToPlans,
  cancelTariff,
  chooseTariff,
  closeTariffPopup,
  confirmTariff,
  openTariffPopup,
  restorePlan,
  switchBilling,
} from "@/features/profile/tariff";
import { DEMO_ACCOUNT } from "@/mocks/account";

type ProfileState = {
  name: string;
  avatar: ProfileAvatar;
  tariff: TariffState;
  rename: (name: string) => void;
  setAvatar: (patch: Partial<ProfileAvatar>) => void;
  openTariffs: () => void;
  closeTariffs: () => void;
  switchBilling: (billing: Billing) => void;
  chooseTariff: (plan: PlanId) => void;
  backToPlans: () => void;
  confirmTariff: () => void;
  cancelTariff: () => void;
  restorePlan: (plan: PlanId) => void;
};

/** Имя, аватар и выбранный тариф. Оплата никуда не уходит. */
export const useProfileStore = create<ProfileState>()((set) => ({
  name: DEMO_ACCOUNT.name,
  avatar: INITIAL_AVATAR,
  tariff: INITIAL_TARIFF,
  rename: (name) => set({ name }),
  setAvatar: (patch) =>
    set((state) => ({ avatar: { ...state.avatar, ...patch } })),
  openTariffs: () =>
    set((state) => ({ tariff: openTariffPopup(state.tariff) })),
  closeTariffs: () =>
    set((state) => ({ tariff: closeTariffPopup(state.tariff) })),
  switchBilling: (billing) =>
    set((state) => ({ tariff: switchBilling(state.tariff, billing) })),
  chooseTariff: (plan) =>
    set((state) => ({ tariff: chooseTariff(state.tariff, plan) })),
  backToPlans: () => set((state) => ({ tariff: backToPlans(state.tariff) })),
  confirmTariff: () =>
    set((state) => ({ tariff: confirmTariff(state.tariff) })),
  cancelTariff: () => set((state) => ({ tariff: cancelTariff(state.tariff) })),
  restorePlan: (plan) =>
    set((state) => ({ tariff: restorePlan(state.tariff, plan) })),
}));
