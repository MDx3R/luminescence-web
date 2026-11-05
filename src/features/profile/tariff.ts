export type PlanId = "free" | "plus" | "pro" | "teams";

export type PlanMark = "Plus" | "Pro";

export type TariffState = {
  open: boolean;
  plan: PlanId;
};

export type Plan = {
  id: PlanId;
  name: string;
  /** Пометка рядом с названием. Не заменяет его. */
  mark: PlanMark | null;
  price: string;
  caption: string;
  /** Четвёртая карточка: розовая подложка. */
  pink: boolean;
};

export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    mark: null,
    price: "0 ₽",
    caption: "Базовый функционал с ограничениями",
    pink: false,
  },
  {
    id: "plus",
    name: "Базовый",
    mark: "Plus",
    price: "990 ₽/мес",
    caption: "Полный доступ для одного пользователя",
    pink: false,
  },
  {
    id: "pro",
    name: "Профессиональный",
    mark: "Pro",
    price: "1 990 ₽/мес",
    caption: "Расширенные лимиты и ассистенты",
    pink: false,
  },
  {
    id: "teams",
    name: "Teams",
    mark: null,
    price: "20–100 тыс. ₽/мес",
    caption: "Вузы и организации, развёртывание в контуре",
    pink: true,
  },
];

export const INITIAL_TARIFF: TariffState = {
  open: false,
  plan: "free",
};

export function planById(id: PlanId): Plan {
  const plan = PLANS.find((item) => item.id === id);
  if (!plan) throw new Error(`Неизвестный тариф: ${id}`);
  return plan;
}

/** Четыре карточки окна, сверху как в списке. */
export function planCards(): readonly Plan[] {
  return PLANS;
}

export function openTariffPopup(state: TariffState): TariffState {
  return { ...state, open: true };
}

export function closeTariffPopup(state: TariffState): TariffState {
  return { ...state, open: false };
}

/** Выбор карточки остаётся на этом устройстве: без оплаты и без сети. */
export function chooseTariff(state: TariffState, plan: PlanId): TariffState {
  return { ...state, plan, open: false };
}

export function cancelTariff(state: TariffState): TariffState {
  return { ...state, plan: "free", open: false };
}

export function restorePlan(state: TariffState, plan: PlanId): TariffState {
  return { ...state, plan };
}
