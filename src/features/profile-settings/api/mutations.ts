"use client";

import { useQueryClient } from "@tanstack/react-query";

import {
  accountQueries,
  accountWithAvatar,
  accountWithName,
  accountWithPlan,
  applyChoice,
  createPaymentRecord,
  planById,
  toggleNotice,
  type Billing,
  type NoticeKey,
  type PaymentRecord,
  type PlanId,
  type ProfileAccount,
  type ProfileAvatar,
  type ProfileSettings,
  type SettingKey,
} from "@/entities/account";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";

let paymentSequence = 0;

/** Набор мутаций TanStack Query для профиля, тарифов и уведомлений. */
export function useProfileMutations() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  function saveName(draft: string): void {
    const trimmed = draft.trim();
    if (!trimmed) return;
    queryClient.setQueryData<ProfileAccount>(
      accountQueries.profile().queryKey,
      (current) => (current ? accountWithName(current, trimmed) : current)
    );
    showToast("Имя сохранено", undefined, "bottom");
  }

  function updateAvatar(patch: Partial<ProfileAvatar>): void {
    queryClient.setQueryData<ProfileAccount>(
      accountQueries.profile().queryKey,
      (current) => (current ? accountWithAvatar(current, patch) : current)
    );
  }

  function switchPlan(planId: PlanId, billing: Billing): void {
    const plan = planById(planId);
    let payment: PaymentRecord | undefined;
    if (plan.monthly !== null && plan.monthly > 0) {
      paymentSequence += 1;
      payment = createPaymentRecord(
        planId,
        billing,
        getNow(),
        `pay-live-${paymentSequence}`
      );
    }

    queryClient.setQueryData<ProfileAccount>(
      accountQueries.profile().queryKey,
      (current) =>
        current ? accountWithPlan(current, planId, payment) : current
    );

    if (payment) {
      queryClient.setQueryData<PaymentRecord[]>(
        accountQueries.payments().queryKey,
        (current) => (current ? [payment, ...current] : [payment])
      );
    }

    showToast(`Тариф переключён на ${plan.name}`, undefined, "bottom");
  }

  function requestEnterpriseLead(): void {
    showToast("Заявка на Enterprise отправлена", undefined, "bottom");
  }

  function updateSettingChoice(key: SettingKey, value: string): void {
    queryClient.setQueryData<ProfileSettings>(
      accountQueries.settings().queryKey,
      (current) => (current ? applyChoice(current, key, value) : current)
    );
  }

  function toggleNotification(key: NoticeKey): void {
    queryClient.setQueryData<ProfileSettings>(
      accountQueries.settings().queryKey,
      (current) => (current ? toggleNotice(current, key) : current)
    );
  }

  return {
    saveName,
    updateAvatar,
    switchPlan,
    requestEnterpriseLead,
    updateSettingChoice,
    toggleNotification,
  };
}
