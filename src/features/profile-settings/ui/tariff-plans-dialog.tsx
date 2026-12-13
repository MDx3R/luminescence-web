"use client";

import { useQuery } from "@tanstack/react-query";

import {
  accountQueries,
  paymentQuote,
  planById,
  planCards,
  type Billing,
  type PlanCard,
} from "@/entities/account";
import { useProfileMutations } from "@/features/profile-settings/api/mutations";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogSurface } from "@/shared/ui/dialog";
import { Icon } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";

const BILLING_OPTIONS: readonly { value: Billing; label: string }[] = [
  { value: "month", label: "Помесячно" },
  { value: "year", label: "За год · −20 %" },
];

/**
 * Диалог выбора тарифа (`modal-wide-w: 1040px`) с переключением
 * «Помесячно» / «За год · −20 %», шагом оформления и живым переключением тарифа.
 */
export function TariffPlansDialog() {
  const { data: account } = useQuery(accountQueries.profile());

  const tariff = useProfileSettingsStore((state) => state.tariff);
  const closePlansModal = useProfileSettingsStore(
    (state) => state.closePlansModal
  );
  const setBillingCycle = useProfileSettingsStore(
    (state) => state.setBillingCycle
  );
  const selectTariffPlan = useProfileSettingsStore(
    (state) => state.selectTariffPlan
  );
  const goBackToPlans = useProfileSettingsStore((state) => state.goBackToPlans);
  const confirmSelectedTariff = useProfileSettingsStore(
    (state) => state.confirmSelectedTariff
  );
  const setPaymentsModalOpen = useProfileSettingsStore(
    (state) => state.setPaymentsModalOpen
  );

  const { switchPlan, requestEnterpriseLead } = useProfileMutations();

  if (!account) {
    return null;
  }

  const cards = planCards(account.plan, tariff.billing);
  const payPlan = tariff.payFor ? planById(tariff.payFor) : null;
  const quote =
    tariff.step === "pay" && payPlan
      ? paymentQuote(payPlan, tariff.billing)
      : null;

  function handleCardAction(card: PlanCard) {
    if (card.action === "lead") {
      requestEnterpriseLead();
      closePlansModal();
      return;
    }
    if (card.action === "primary" || card.action === "line") {
      selectTariffPlan(card.id);
    }
  }

  function handleConfirmPayment() {
    const confirmedPlan = confirmSelectedTariff();
    if (!confirmedPlan) return;
    switchPlan(confirmedPlan, tariff.billing);
  }

  return (
    <Dialog
      open={tariff.open}
      onOpenChange={(open) => {
        if (!open) closePlansModal();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        {tariff.step === "pay" && payPlan && quote ? (
          <DialogSurface
            variant="default"
            title={`Оформление ${payPlan.name}`}
            onBack={goBackToPlans}
            closable
            onClose={closePlansModal}
            footer={
              <Button
                variant="primary"
                className="w-full"
                onClick={handleConfirmPayment}
              >
                Перейти к оплате
              </Button>
            }
          >
            <div className="flex flex-col gap-[var(--space-2)] py-[var(--space-2)] text-[length:var(--text-sm)]">
              <div className="flex items-center justify-between gap-[var(--space-2)]">
                <span className="text-muted">{quote.line}</span>
                <span className="text-ink tabular-nums">{quote.price}</span>
              </div>
              {quote.save ? (
                <div className="flex items-center justify-between gap-[var(--space-2)]">
                  <span className="text-muted">Скидка за год (20 %)</span>
                  <span className="text-csv tabular-nums">{quote.save}</span>
                </div>
              ) : null}
              <div className="mt-[var(--space-1)] flex items-center justify-between gap-[var(--space-2)] border-t border-line pt-[var(--space-2)] font-semibold">
                <span className="text-ink">Итого</span>
                <span className="text-ink tabular-nums">{quote.total}</span>
              </div>
            </div>
          </DialogSurface>
        ) : (
          <DialogSurface
            variant="plans"
            title="Тарифы"
            headerExtra={
              <SegmentedControl
                label="Период оплаты"
                options={BILLING_OPTIONS}
                value={tariff.billing}
                onValueChange={setBillingCycle}
              />
            }
            closable
            onClose={closePlansModal}
            className="gap-[var(--space-4)] p-[var(--space-5)]"
          >
            <div className="grid grid-cols-4 gap-[var(--space-3)]">
              {cards.map((card) => (
                <article
                  key={card.id}
                  className={cn(
                    "flex flex-col gap-[var(--space-3)] rounded-lg border bg-surface p-[var(--space-4)]",
                    card.highlighted ? "border-accent" : "border-line"
                  )}
                >
                  <div className="flex items-center justify-between gap-[var(--space-2)]">
                    <h3 className="m-0 text-[length:var(--text-base)] font-semibold text-ink">
                      {card.name}
                    </h3>
                    {card.yours ? (
                      <span className="rounded-pill bg-fill px-[var(--space-2)] py-[var(--space-0-5)] text-[length:var(--text-xs)] font-medium text-muted">
                        Ваш тариф
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-[var(--space-0-5)]">
                    {card.price ? (
                      <div className="flex items-baseline gap-[var(--space-1-5)]">
                        <strong className="text-[length:var(--text-kpi)] font-semibold text-ink tabular-nums">
                          {card.price}
                        </strong>
                        {card.listPrice ? (
                          <span className="text-[length:var(--text-sm)] text-subtle tabular-nums line-through">
                            {card.listPrice}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <span className="text-[length:var(--text-xs)] text-subtle">
                      {card.period}
                    </span>
                  </div>

                  <ul className="m-0 flex flex-1 list-none flex-col gap-[var(--space-1-5)] p-0 text-[length:var(--text-sm)] text-ink-body">
                    {card.lines.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-[var(--space-1-5)]"
                      >
                        <Icon
                          name="check"
                          size="sm"
                          className="mt-[var(--space-0-5)] shrink-0 text-accent"
                          aria-hidden
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  {card.cta ? (
                    <Button
                      variant={
                        card.action === "primary" ? "primary" : "outline"
                      }
                      size="sm"
                      onClick={() => handleCardAction(card)}
                    >
                      {card.cta}
                    </Button>
                  ) : null}
                </article>
              ))}
            </div>

            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  closePlansModal();
                  setPaymentsModalOpen(true);
                }}
              >
                История платежей
              </Button>
            </div>
          </DialogSurface>
        )}
      </DialogContent>
    </Dialog>
  );
}
