"use client";

import { useQuery } from "@tanstack/react-query";

import { accountQueries, type PaymentStatus } from "@/entities/account";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooterActions,
  DialogSurface,
} from "@/shared/ui/dialog";

const PAYMENT_STATUS_LABEL: Readonly<Record<PaymentStatus, string>> = {
  paid: "Оплачен",
  refunded: "Возврат",
};

/** Диалог истории платежей профиля. */
export function PaymentsHistoryDialog() {
  const { data: payments = [] } = useQuery(accountQueries.payments());
  const paymentsModalOpen = useProfileSettingsStore(
    (state) => state.paymentsModalOpen
  );
  const setPaymentsModalOpen = useProfileSettingsStore(
    (state) => state.setPaymentsModalOpen
  );

  return (
    <Dialog open={paymentsModalOpen} onOpenChange={setPaymentsModalOpen}>
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="wide"
          title="История платежей"
          closable
          onClose={() => setPaymentsModalOpen(false)}
          footer={
            <DialogFooterActions>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPaymentsModalOpen(false)}
              >
                Закрыть
              </Button>
            </DialogFooterActions>
          }
        >
          {payments.length === 0 ? (
            <p className="m-0 py-[var(--space-3)] text-[length:var(--text-sm)] text-subtle">
              Платежей пока не было
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-line">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between gap-[var(--space-3)] py-[var(--space-2-5)] text-[length:var(--text-sm)]"
                >
                  <div className="flex min-w-0 flex-col gap-[var(--space-0-5)]">
                    <span className="font-medium text-ink">
                      {`${payment.planName} · ${payment.billing === "year" ? "год" : "месяц"}`}
                    </span>
                    <span className="text-[length:var(--text-xs)] text-subtle">
                      {payment.paidAt}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-[var(--space-3)]">
                    <span className="rounded-pill bg-fill px-[var(--space-2)] py-[var(--space-0-5)] text-[length:var(--text-xs)] text-muted">
                      {PAYMENT_STATUS_LABEL[payment.status]}
                    </span>
                    <span className="font-medium text-ink tabular-nums">
                      {payment.amountLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
