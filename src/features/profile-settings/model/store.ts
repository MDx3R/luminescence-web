import { create } from "zustand";

import {
  INITIAL_TARIFF,
  backToPlans,
  chooseTariff,
  closeTariffPopup,
  confirmTariff,
  openTariffPopup,
  switchBilling,
  type Billing,
  type PlanId,
  type ProfilePeriod,
  type TariffState,
} from "@/entities/account";

export interface ProfileSettingsStoreState {
  period: ProfilePeriod;
  tariff: TariffState;
  paymentsModalOpen: boolean;
  avatarPickerOpen: boolean;
  editingName: boolean;
  nameDraft: string;

  setPeriod: (period: ProfilePeriod) => void;

  openPlansModal: () => void;
  closePlansModal: () => void;
  setBillingCycle: (billing: Billing) => void;
  selectTariffPlan: (planId: PlanId) => void;
  goBackToPlans: () => void;
  confirmSelectedTariff: () => PlanId | null;

  setPaymentsModalOpen: (open: boolean) => void;
  setAvatarPickerOpen: (open: boolean) => void;

  startEditingName: (currentName: string) => void;
  setNameDraft: (draft: string) => void;
  cancelEditingName: () => void;

  reset: () => void;
}

const INITIAL_STATE = {
  period: "days" as ProfilePeriod,
  tariff: INITIAL_TARIFF,
  paymentsModalOpen: false,
  avatarPickerOpen: false,
  editingName: false,
  nameDraft: "",
};

export const useProfileSettingsStore = create<ProfileSettingsStoreState>()(
  (set, get) => ({
    ...INITIAL_STATE,

    setPeriod: (period) => set({ period }),

    openPlansModal: () =>
      set((state) => ({ tariff: openTariffPopup(state.tariff) })),
    closePlansModal: () =>
      set((state) => ({ tariff: closeTariffPopup(state.tariff) })),
    setBillingCycle: (billing) =>
      set((state) => ({ tariff: switchBilling(state.tariff, billing) })),
    selectTariffPlan: (planId) =>
      set((state) => ({ tariff: chooseTariff(state.tariff, planId) })),
    goBackToPlans: () =>
      set((state) => ({ tariff: backToPlans(state.tariff) })),
    confirmSelectedTariff: () => {
      const result = confirmTariff(get().tariff);
      set({ tariff: result.state });
      return result.plan;
    },

    setPaymentsModalOpen: (paymentsModalOpen) => set({ paymentsModalOpen }),
    setAvatarPickerOpen: (avatarPickerOpen) => set({ avatarPickerOpen }),

    startEditingName: (currentName) =>
      set({ editingName: true, nameDraft: currentName }),
    setNameDraft: (nameDraft) => set({ nameDraft }),
    cancelEditingName: () => set({ editingName: false, nameDraft: "" }),

    reset: () => set(INITIAL_STATE),
  })
);
