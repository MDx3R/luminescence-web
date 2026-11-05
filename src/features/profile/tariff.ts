import { formatWholeRubles } from "@/features/profile/format";

export type PlanId = "free" | "plus" | "pro" | "teams";

export type Billing = "month" | "year";

export type TariffStep = "plans" | "pay";

export type TariffState = {
  open: boolean;
  step: TariffStep;
  billing: Billing;
  plan: PlanId;
  /** Тариф на шаге оплаты. Пусто, пока человек смотрит список. */
  payFor: PlanId | null;
};

export type Plan = {
  id: PlanId;
  name: string;
  /** Цена за месяц без скидки. У Free — 0, у Teams цены нет. */
  monthly: number | null;
  features: readonly string[];
};

export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    features: [
      "500 сообщений в месяц",
      "10 запусков графов",
      "1 ГБ источников",
      "Агенты из библиотеки",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    monthly: 990,
    features: [
      "2 500 сообщений в месяц",
      "100 запусков графов",
      "10 ГБ источников",
      "Агенты из библиотеки",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 1990,
    features: [
      "5 000 сообщений в месяц",
      "200 запусков графов",
      "20 ГБ источников",
      "Параллельные агенты",
    ],
  },
  {
    id: "teams",
    name: "Teams",
    monthly: null,
    features: [
      "Всё из Pro",
      "Общие папки и источники",
      "Агенты для команды",
      "Управление участниками",
    ],
  },
];

const RANK: Record<PlanId, number> = {
  free: 0,
  plus: 1,
  pro: 2,
  teams: 3,
};

export const INITIAL_TARIFF: TariffState = {
  open: false,
  step: "plans",
  billing: "month",
  plan: "free",
  payFor: null,
};

export function planById(id: PlanId): Plan {
  const plan = PLANS.find((item) => item.id === id);
  if (!plan) throw new Error(`Неизвестный тариф: ${id}`);
  return plan;
}

/** Годовая цена за месяц: −20% и округление до 10 ₽. */
export function yearlyMonthlyPrice(monthly: number): number {
  return Math.round((monthly * 0.8) / 10) * 10;
}

/** Цена на карточке: за месяц, со скидкой если выбран год. Пусто, если цены нет. */
export function planPrice(plan: Plan, billing: Billing): string {
  if (plan.monthly === null) return "";
  if (plan.monthly === 0) return "0 ₽";
  const amount =
    billing === "year" ? yearlyMonthlyPrice(plan.monthly) : plan.monthly;
  return formatWholeRubles(amount);
}

export type PlanCardAction = "current" | "primary" | "link" | "none";

export type PlanCard = {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  features: readonly string[];
  /** Pro подсвечен, пока человек на Free: это главный следующий шаг. */
  highlighted: boolean;
  action: PlanCardAction;
  cta: string;
};

/** Карточки окна тарифов для текущего плана и выбранной оплаты. */
export function planCards(current: PlanId, billing: Billing): PlanCard[] {
  return PLANS.map((plan) => {
    const priced = plan.monthly !== null;
    const isCurrent = plan.id === current;
    const upgrades = RANK[plan.id] > RANK[current];
    const primary = priced && upgrades && plan.id === "pro";
    const link = priced && !isCurrent && !primary && plan.id !== "free";
    const action: PlanCardAction = primary
      ? "primary"
      : link
        ? "link"
        : isCurrent
          ? "current"
          : "none";
    return {
      id: plan.id,
      name: plan.name,
      price: planPrice(plan, billing),
      period:
        plan.monthly === null
          ? ""
          : plan.monthly === 0
            ? "навсегда"
            : "в месяц",
      features: plan.features,
      highlighted: plan.id === "pro" && current === "free",
      action,
      cta: priced ? `Перейти на ${plan.name}` : "",
    };
  });
}

export type PaymentQuote = {
  line: string;
  /** Цена без скидки: месяц или двенадцать месяцев. */
  price: string;
  /** «−2 400 ₽» только у годовой оплаты. */
  save: string | null;
  total: string;
};

/** Сумма на шаге «Перейти к оплате». Сеть не вызывается. */
export function paymentQuote(plan: Plan, billing: Billing): PaymentQuote {
  if (plan.monthly === null) {
    throw new Error(`У тарифа ${plan.name} нет цены`);
  }
  const monthly = plan.monthly;
  const year = billing === "year";
  const list = year ? monthly * 12 : monthly;
  const due = year ? yearlyMonthlyPrice(monthly) * 12 : monthly;
  const period = year ? "год" : "месяц";
  return {
    line: `${plan.name} · ${period}`,
    price: formatWholeRubles(list),
    save: year ? `−${formatWholeRubles(list - due)}` : null,
    total: formatWholeRubles(due),
  };
}

export function openTariffPopup(state: TariffState): TariffState {
  return { ...state, open: true, step: "plans", payFor: null };
}

export function closeTariffPopup(state: TariffState): TariffState {
  return { ...state, open: false, step: "plans", payFor: null };
}

/** Помесячно или год со скидкой. Выбор только локальный. */
export function switchBilling(
  state: TariffState,
  billing: Billing
): TariffState {
  return { ...state, billing };
}

/** «Перейти на Pro» открывает локальный шаг оплаты, без платёжной страницы. Teams без цены туда не ведёт. */
export function chooseTariff(state: TariffState, plan: PlanId): TariffState {
  if (planById(plan).monthly === null) return state;
  return { ...state, open: true, step: "pay", payFor: plan };
}

export function backToPlans(state: TariffState): TariffState {
  return { ...state, step: "plans" };
}

/** «Перейти к оплате» просто отмечает тариф выбранным. */
export function confirmTariff(state: TariffState): TariffState {
  if (!state.payFor) return state;
  return {
    ...state,
    plan: state.payFor,
    payFor: null,
    open: false,
    step: "plans",
  };
}

export function cancelTariff(state: TariffState): TariffState {
  return { ...state, plan: "free", open: false, step: "plans", payFor: null };
}

export function restorePlan(state: TariffState, plan: PlanId): TariffState {
  return { ...state, plan };
}
