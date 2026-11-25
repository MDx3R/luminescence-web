"use client";

import { useQuery } from "@tanstack/react-query";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { profileQueries, useUpdateAccount } from "@/features/profile/api";
import { ProfileTabs } from "@/features/profile/components/profile-tabs";
import { accountWithPlan } from "@/features/profile/model";
import { useProfileStore } from "@/features/profile/store";
import {
  confirmTariff,
  isPaidPlan,
  paymentQuote,
  planById,
  planCards,
  type Billing,
} from "@/features/profile/tariff";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

const BILLS: readonly { value: Billing; label: string }[] = [
  { value: "month", label: "Месяц" },
  { value: "year", label: "Годовая · −20%" },
];

/**
 * Тарифы и шаг оформления в том же окне. «Перейти к оплате» только
 * меняет план в кэше аккаунта и закрывает окно.
 */
export function TariffDialog() {
  const { data: account } = useQuery(profileQueries.account());
  const updateAccount = useUpdateAccount();
  const tariff = useProfileStore((state) => state.tariff);
  const closeTariffs = useProfileStore((state) => state.closeTariffs);
  const switchBilling = useProfileStore((state) => state.switchBilling);
  const chooseTariff = useProfileStore((state) => state.chooseTariff);
  const backToPlans = useProfileStore((state) => state.backToPlans);
  const replaceTariff = useProfileStore((state) => state.replaceTariff);
  const showToast = useToastStore((state) => state.showToast);
  if (!account) return null;

  const paying =
    tariff.step === "pay" && tariff.payFor ? planById(tariff.payFor) : null;
  const quote =
    paying && paying.monthly !== null
      ? paymentQuote(paying, tariff.billing)
      : null;
  const cards = planCards(account.plan, tariff.billing);

  const pay = () => {
    const next = confirmTariff(tariff);
    const plan = next.plan;
    replaceTariff(next.state);
    if (!plan) return;
    updateAccount((current) => accountWithPlan(current, plan));
    showToast(`Подписка ${planById(plan).name} оформлена`, undefined, "bottom");
  };

  const cancel = () => {
    const previous = account.plan;
    updateAccount((current) => accountWithPlan(current, "free"));
    closeTariffs();
    showToast(
      "Подписка отменена, Free с 1 декабря",
      {
        label: "Отменить",
        onSelect: () =>
          updateAccount((current) => accountWithPlan(current, previous)),
      },
      "bottom"
    );
  };

  return (
    <Dialog
      open={tariff.open}
      onOpenChange={(next) => {
        if (!next) closeTariffs();
      }}
    >
      <DialogContent
        aria-label="Тарифы"
        aria-modal="true"
        className="w-full border border-border-strong shadow-palette"
      >
        <header className="flex items-center gap-2 py-2 pr-2 pl-5">
          {tariff.step === "pay" ? (
            <IconButton
              label="Назад"
              tooltipSide="bottom"
              onClick={backToPlans}
            >
              <Icon name="arrow-left" size="md" />
            </IconButton>
          ) : null}
          <DialogTitle className="min-w-0 flex-1 text-ui-title text-ink">
            {paying ? `Оформление ${paying.name}` : "Тарифы"}
          </DialogTitle>
          {tariff.step === "plans" ? (
            <ProfileTabs
              label="Период оплаты"
              value={tariff.billing}
              options={BILLS}
              onChange={switchBilling}
            />
          ) : null}
          <IconButton
            label="Закрыть"
            tooltip="Закрыть · Esc"
            tooltipSide="bottom"
            render={<DialogClose />}
          >
            <Icon name="close" size="md" />
          </IconButton>
        </header>
        {tariff.step === "plans" ? (
          <div className="px-5 pt-1 pb-5">
            <div className="grid grid-cols-4 gap-2">
              {cards.map((card) => (
                <article
                  key={card.id}
                  className={cn(
                    "flex flex-col gap-5 rounded-xl border border-border bg-surface p-5",
                    card.highlighted && "border-ink ring-1 ring-ink"
                  )}
                >
                  <div>
                    <h3 className="text-ui-row font-semibold text-ink">
                      {card.name}
                    </h3>
                    {card.yours ? (
                      <p className="mt-1 text-ui-meta text-muted-foreground">
                        Ваш тариф
                      </p>
                    ) : null}
                    {card.price ? (
                      <p className="mt-2 text-ui-title text-ink tabular-nums">
                        {card.listPrice ? (
                          <s className="mr-1.5 text-ui-row font-medium text-muted-foreground">
                            {card.listPrice}
                          </s>
                        ) : null}
                        {card.price}
                      </p>
                    ) : null}
                    <p className="text-ui-meta text-subtle-foreground">
                      {card.period}
                    </p>
                  </div>
                  <ul className="flex flex-1 flex-col gap-2">
                    {card.lines.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-1.5 text-ui-row text-ink"
                      >
                        <Icon
                          name="check"
                          size="md"
                          className="mt-0.5 shrink-0 text-accent"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  {card.action === "primary" || card.action === "line" ? (
                    <Button
                      variant={
                        card.action === "primary" ? "primary" : "outline"
                      }
                      className={cn(
                        "h-row-h w-full px-3 text-ui-row",
                        card.action === "primary" &&
                          "bg-ink text-on-ink hover:bg-ink"
                      )}
                      onClick={() => chooseTariff(card.id)}
                    >
                      {card.cta}
                    </Button>
                  ) : null}
                  {card.action === "lead" ? (
                    <Button
                      variant="outline"
                      className="h-row-h w-full px-3 text-ui-row"
                      onClick={() =>
                        showToast("Заявка оставлена", undefined, "bottom")
                      }
                    >
                      {card.cta}
                    </Button>
                  ) : null}
                </article>
              ))}
            </div>
            {isPaidPlan(account.plan) ? (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  className="cursor-pointer text-ui-meta text-subtle-foreground"
                  onClick={cancel}
                >
                  Отменить подписку
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {quote ? (
          <div className="flex flex-col gap-3 px-6 pt-1 pb-6">
            <ProfileTabs
              label="Период оплаты"
              value={tariff.billing}
              options={BILLS}
              onChange={switchBilling}
            />
            <div className="flex flex-col gap-2 text-base text-ink">
              <div className="flex gap-3">
                <span className="min-w-0 flex-1">{quote.line}</span>
                <span className="tabular-nums">{quote.price}</span>
              </div>
              {quote.save ? (
                <div className="flex gap-3">
                  <span className="min-w-0 flex-1">Скидка −20%</span>
                  <span className="tabular-nums">{quote.save}</span>
                </div>
              ) : null}
              <div className="border-t border-separator" />
              <div className="flex gap-3 font-semibold">
                <span className="min-w-0 flex-1">Итого сегодня</span>
                <span className="tabular-nums">{quote.total}</span>
              </div>
            </div>
            <Button
              variant="primary"
              className="h-row-h w-full bg-ink px-3 text-base text-on-ink hover:bg-ink"
              onClick={pay}
            >
              Перейти к оплате
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
