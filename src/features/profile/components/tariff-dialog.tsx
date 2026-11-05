"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  ProfileBackIcon,
  ProfileCheckIcon,
  ProfileCloseIcon,
} from "@/features/profile/components/profile-icons";
import {
  profileSegmentItemClass,
  profileSegmentTrackClass,
} from "@/features/profile/segments";
import { useProfileStore } from "@/features/profile/store";
import {
  paymentQuote,
  planById,
  planCards,
  type Billing,
} from "@/features/profile/tariff";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

const BILLING: readonly { value: Billing; label: string }[] = [
  { value: "month", label: "Помесячно" },
  { value: "year", label: "Годовая · −20%" },
];

/** Тарифы и локальный шаг оплаты. Денег никуда не списывает. */
export function TariffDialog() {
  const tariff = useProfileStore((state) => state.tariff);
  const closeTariffs = useProfileStore((state) => state.closeTariffs);
  const switchBilling = useProfileStore((state) => state.switchBilling);
  const chooseTariff = useProfileStore((state) => state.chooseTariff);
  const backToPlans = useProfileStore((state) => state.backToPlans);
  const confirmTariff = useProfileStore((state) => state.confirmTariff);
  const cancelTariff = useProfileStore((state) => state.cancelTariff);
  const restorePlan = useProfileStore((state) => state.restorePlan);
  const showToast = useToastStore((state) => state.showToast);
  const paying =
    tariff.step === "pay" && tariff.payFor ? planById(tariff.payFor) : null;
  const quote =
    paying && paying.monthly !== null
      ? paymentQuote(paying, tariff.billing)
      : null;
  const cards = planCards(tariff.plan, tariff.billing);

  return (
    <Dialog
      open={tariff.open}
      onOpenChange={(next) => {
        if (!next) closeTariffs();
      }}
    >
      <DialogContent
        aria-label="Тарифы"
        backdropClassName="bg-foreground/18"
        className="w-max border border-border-strong shadow-[0_24px_64px_rgb(31_30_29/0.18)]!"
      >
        <header className="flex h-[52px] shrink-0 items-center gap-2 pr-2 pl-5">
          {tariff.step === "pay" && (
            <IconButton
              label="Назад"
              delay={0}
              tooltipSide="bottom"
              onClick={backToPlans}
              className="-ml-2.5"
            >
              <ProfileBackIcon />
            </IconButton>
          )}
          <DialogTitle className="shrink-0 text-[15px]">
            {tariff.step === "pay" && paying
              ? `Оформление ${paying.name}`
              : "Тарифы"}
          </DialogTitle>
          <SegmentedControl
            label="Оплата"
            className={cn(
              "ml-auto w-[240px] shrink-0",
              profileSegmentTrackClass
            )}
            itemClassName={profileSegmentItemClass}
            value={tariff.billing}
            onValueChange={switchBilling}
            options={BILLING}
          />
          <IconButton
            label="Закрыть"
            delay={0}
            tooltip="Закрыть · Esc"
            tooltipSide="bottom"
            render={<DialogClose />}
          >
            <ProfileCloseIcon />
          </IconButton>
        </header>
        {tariff.step === "plans" ? (
          <div className="px-5 pt-1 pb-5">
            <div className="grid w-max grid-cols-2 gap-2.5">
              {cards.map((card) => (
                <article
                  key={card.id}
                  className={cn(
                    "flex min-h-[320px] w-[213px] flex-col gap-[18px] rounded-xl border border-[#E8E6DF] bg-surface px-[18px] pt-5 pb-4",
                    card.highlighted &&
                      "border-[#A5A5EC] shadow-[0_0_0_1px_#A5A5EC]"
                  )}
                >
                  <div>
                    <h3 className="text-[14px] font-semibold">{card.name}</h3>
                    {card.price ? (
                      <p className="mt-1.5 text-[24px] leading-[1.2] font-semibold tracking-[-0.015em] whitespace-nowrap">
                        {card.price}
                      </p>
                    ) : null}
                    {card.period ? (
                      <p className="text-label text-subtle-foreground">
                        {card.period}
                      </p>
                    ) : null}
                  </div>
                  <ul className="flex flex-1 flex-col gap-2.5">
                    {card.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-[7px] text-ui leading-[1.4] text-body-foreground"
                      >
                        <ProfileCheckIcon className="mt-0.5 shrink-0 text-accent" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex h-8 items-center justify-center text-ui">
                    {card.action === "primary" && (
                      <Button
                        variant="primary"
                        className="h-8 w-full rounded-lg font-medium hover:bg-body-foreground"
                        onClick={() => chooseTariff(card.id)}
                      >
                        {card.cta}
                      </Button>
                    )}
                    {card.action === "link" && (
                      <button
                        type="button"
                        className="cursor-pointer text-link hover:text-[#2F2FA8]"
                        onClick={() => chooseTariff(card.id)}
                      >
                        {card.cta}
                      </button>
                    )}
                    {card.action === "current" && (
                      <span className="text-subtle-foreground">Ваш тариф</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
            {tariff.plan !== "free" && (
              <div className="mt-3.5 text-center">
                <button
                  type="button"
                  className="cursor-pointer text-label text-subtle-foreground hover:text-subtle-foreground"
                  onClick={() => {
                    const previous = tariff.plan;
                    cancelTariff();
                    showToast(
                      "Подписка отменена, Free с 1 декабря",
                      {
                        label: "Отменить",
                        onSelect: () => restorePlan(previous),
                      },
                      "bottom"
                    );
                  }}
                >
                  Отменить подписку
                </button>
              </div>
            )}
          </div>
        ) : (
          quote &&
          paying && (
            <div className="mx-auto flex w-[360px] flex-col gap-3.5 px-0 pt-2 pb-6">
              <div className="flex flex-col gap-2 text-body">
                <div className="flex">
                  <span className="flex-1 text-body-foreground">
                    {quote.line}
                  </span>
                  <span className="tabular-nums">{quote.price}</span>
                </div>
                {quote.save && (
                  <div className="flex text-[#15803D]">
                    <span className="flex-1">Скидка за год</span>
                    <span>{quote.save}</span>
                  </div>
                )}
                <div className="h-px bg-hover" />
                <div className="flex font-semibold">
                  <span className="flex-1">Итого сегодня</span>
                  <span className="tabular-nums">{quote.total}</span>
                </div>
              </div>
              <Button
                variant="primary"
                className="h-9 w-full rounded-lg text-body font-medium hover:bg-body-foreground"
                onClick={() => {
                  confirmTariff();
                  showToast(
                    `Подписка ${paying.name} оформлена`,
                    undefined,
                    "bottom"
                  );
                }}
              >
                Перейти к оплате
              </Button>
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
