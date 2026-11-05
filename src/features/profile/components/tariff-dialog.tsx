"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { ProfileCloseIcon } from "@/features/profile/components/profile-icons";
import { useProfileStore } from "@/features/profile/store";
import { planCards } from "@/features/profile/tariff";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

/** Тарифы. Выбор только локальный: денег и сети здесь нет. */
export function TariffDialog() {
  const tariff = useProfileStore((state) => state.tariff);
  const closeTariffs = useProfileStore((state) => state.closeTariffs);
  const chooseTariff = useProfileStore((state) => state.chooseTariff);
  const cancelTariff = useProfileStore((state) => state.cancelTariff);
  const restorePlan = useProfileStore((state) => state.restorePlan);
  const showToast = useToastStore((state) => state.showToast);
  const cards = planCards();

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
        className="w-[975px] border border-border-strong shadow-[0_24px_64px_rgb(31_30_29/0.18)]!"
      >
        <header className="flex h-[52px] shrink-0 items-center gap-2 pr-2 pl-5">
          <DialogTitle className="min-w-0 flex-1 text-[15px]">
            Тарифы
          </DialogTitle>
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
        <div className="px-5 pt-1 pb-5">
          <div className="grid grid-cols-4 items-start gap-3">
            {cards.map((card) => {
              const current = card.id === tariff.plan;
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={current}
                  onClick={() => {
                    if (current) return;
                    if (card.id === "free") {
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
                      return;
                    }
                    chooseTariff(card.id);
                    showToast(
                      `Подписка ${card.name} оформлена`,
                      undefined,
                      "bottom"
                    );
                  }}
                  className={cn(
                    "flex min-w-0 cursor-pointer flex-col gap-3 rounded-xl border px-4 py-4 text-left",
                    card.pink
                      ? "border-[#F0D4DE] bg-[#FBECF1]"
                      : "border-[#E6E6EA] bg-[#F4F4F6]",
                    current && "border-[#243C93] shadow-[0_0_0_1px_#243C93]"
                  )}
                >
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-semibold text-[#E02353]">
                      {card.name}
                    </span>
                    {card.mark && (
                      <span className="inline-flex h-[18px] items-center rounded-full bg-white px-1.5 text-[10.5px] font-semibold text-[#243C93]">
                        {card.mark}
                      </span>
                    )}
                  </span>
                  <span className="text-[22px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-[#243C93]">
                    {card.price}
                  </span>
                  <span className="text-[13px] leading-[1.35] text-[#5C5C60]">
                    {card.caption}
                  </span>
                </button>
              );
            })}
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
      </DialogContent>
    </Dialog>
  );
}
