import {
  formatGrouped,
  formatWholeRubles,
} from "@/entities/account/lib/format";

export type PlanId = "free" | "plus" | "pro" | "enterprise";

export type Billing = "month" | "year";

export type TariffStep = "plans" | "pay";

/** Окно тарифов. Текущий план живёт в запросе аккаунта, не здесь. */
export type TariffState = {
  open: boolean;
  step: TariffStep;
  billing: Billing;
  /** Тариф на шаге оплаты. Пусто, пока человек смотрит список. */
  payFor: PlanId | null;
};

export type Plan = {
  id: PlanId;
  name: string;
  /** Цена за месяц без скидки. У Free — 0, у Enterprise цены нет. */
  monthly: number | null;
  messages: number;
  runs: number;
  storageGb: number;
  parallel: boolean;
  org: boolean;
};

export type PaymentStatus = "paid" | "refunded";

export type PaymentRecord = {
  id: string;
  plan: PlanId;
  planName: string;
  billing: Billing;
  amount: number;
  amountLabel: string;
  paidAt: string;
  status: PaymentStatus;
};

export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    messages: 500,
    runs: 10,
    storageGb: 1,
    parallel: false,
    org: false,
  },
  {
    id: "plus",
    name: "Plus",
    monthly: 990,
    messages: 2000,
    runs: 50,
    storageGb: 5,
    parallel: false,
    org: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 1990,
    messages: 5000,
    runs: 200,
    storageGb: 20,
    parallel: true,
    org: false,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: null,
    messages: 5000,
    runs: 200,
    storageGb: 50,
    parallel: false,
    org: true,
  },
];

export const INITIAL_TARIFF: TariffState = {
  open: false,
  step: "plans",
  billing: "month",
  payFor: null,
};

export type PlanAction = "current" | "primary" | "line" | "lead" | "none";

export type PlanCard = {
  id: PlanId;
  name: string;
  price: string;
  /** Зачёркнутая цена месяца. Пусто, пока год не выбран или скидки нет. */
  listPrice: string;
  period: string;
  yours: boolean;
  lines: readonly string[];
  /** Pro обведён всегда: и на своём плане, и когда на него можно перейти. */
  highlighted: boolean;
  action: PlanAction;
  cta: string;
};

export function planById(id: PlanId): Plan {
  const plan = PLANS.find((item) => item.id === id);
  if (!plan) throw new Error(`Неизвестный тариф: ${id}`);
  return plan;
}

/** Год дешевле ровно на 20%. Цена на карточке — уже за месяц. */
export function yearlyMonthlyPrice(monthly: number): number {
  return Math.round(monthly * 0.8);
}

export function planPrice(plan: Plan, billing: Billing): string {
  if (plan.monthly === null) return "";
  if (plan.monthly === 0) return "0 ₽";
  const amount =
    billing === "year" ? yearlyMonthlyPrice(plan.monthly) : plan.monthly;
  return formatWholeRubles(amount);
}

function gigabytes(value: number): string {
  return String(value).replace(".", ",");
}

function ownLines(plan: Plan): string[] {
  if (plan.org) {
    return [
      "Общие папки организации",
      "Агенты для команды",
      "Управление участниками",
    ];
  }
  const lines = [
    `${formatGrouped(plan.messages)} сообщений в месяц`,
    `${plan.runs} запусков агентов`,
    `${gigabytes(plan.storageGb)} ГБ источников`,
  ];
  if (plan.parallel) lines.push("Параллельные агенты");
  return lines;
}

/** Чужой платный план сравнивается с текущим. Организация остаётся своим списком. */
function versusLines(plan: Plan, current: Plan): string[] {
  if (plan.id === current.id || plan.org || current.org) return ownLines(plan);
  const lines: string[] = [];
  if (plan.messages !== current.messages) {
    lines.push(
      `${formatGrouped(plan.messages)} сообщений вместо ${formatGrouped(current.messages)}`
    );
  }
  if (plan.runs !== current.runs) {
    lines.push(`${plan.runs} запусков вместо ${current.runs}`);
  }
  if (plan.storageGb !== current.storageGb) {
    lines.push(
      `${gigabytes(plan.storageGb)} ГБ вместо ${gigabytes(current.storageGb)}`
    );
  }
  if (plan.parallel !== current.parallel) {
    lines.push(
      plan.parallel ? "Параллельные агенты" : "Без параллельных агентов"
    );
  }
  return lines.length > 0 ? lines : ownLines(plan);
}

function cardAction(plan: Plan, current: boolean): PlanAction {
  if (current) return "current";
  if (plan.id === "pro") return "primary";
  if (plan.id === "plus") return "line";
  if (plan.org) return "lead";
  return "none";
}

/** Карточки окна. Оплата сюда не входит: её открывает отдельный шаг. */
export function planCards(current: PlanId, billing: Billing): PlanCard[] {
  const currentPlan = planById(current);
  return PLANS.map((plan) => {
    const yours = plan.id === current;
    const struck =
      billing === "year" && plan.monthly !== null && plan.monthly > 0;
    const action = cardAction(plan, yours);
    return {
      id: plan.id,
      name: plan.name,
      price: planPrice(plan, billing),
      listPrice: struck ? formatWholeRubles(plan.monthly ?? 0) : "",
      period: plan.org
        ? "Для организаций"
        : plan.monthly === 0
          ? "навсегда"
          : "в месяц",
      yours,
      lines: yours ? ownLines(plan) : versusLines(plan, currentPlan),
      highlighted: plan.id === "pro",
      action,
      cta:
        action === "primary"
          ? "Перейти на Pro"
          : action === "line"
            ? "Перейти на Plus"
            : action === "lead"
              ? "Оставить заявку"
              : "",
    };
  });
}

export type PaymentQuote = {
  line: string;
  price: string;
  /** Ровно 20% от двенадцати месяцев. У помесячной оплаты пусто. */
  save: string | null;
  total: string;
  totalAmount: number;
};

/** Сумма шага «Перейти к оплате». Запроса наружу нет. */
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
    totalAmount: due,
  };
}

/** Создаёт запись в истории платежей для оформленной подписки. */
export function createPaymentRecord(
  planId: PlanId,
  billing: Billing,
  paidAt: string,
  id: string
): PaymentRecord {
  const plan = planById(planId);
  const quote = paymentQuote(plan, billing);
  return {
    id,
    plan: plan.id,
    planName: plan.name,
    billing,
    amount: quote.totalAmount,
    amountLabel: quote.total,
    paidAt,
    status: "paid",
  };
}

export function openTariffPopup(state: TariffState): TariffState {
  return { ...state, open: true, step: "plans", payFor: null };
}

export function closeTariffPopup(state: TariffState): TariffState {
  return { ...state, open: false, step: "plans", payFor: null };
}

export function switchBilling(
  state: TariffState,
  billing: Billing
): TariffState {
  return { ...state, billing };
}

/**
 * Plus и Pro открывают шаг оформления. Enterprise заявку не превращает
 * в оплату и план не меняет: тост показывает экран.
 */
export function chooseTariff(state: TariffState, plan: PlanId): TariffState {
  if (planById(plan).monthly === null) return state;
  return { ...state, open: true, step: "pay", payFor: plan };
}

export function backToPlans(state: TariffState): TariffState {
  return { ...state, step: "plans", payFor: null };
}

/** «Перейти к оплате» закрывает окно и называет план, который записать в аккаунт. */
export function confirmTariff(state: TariffState): {
  state: TariffState;
  plan: PlanId | null;
} {
  if (!state.payFor) return { state, plan: null };
  return {
    plan: state.payFor,
    state: { ...state, payFor: null, open: false, step: "plans" },
  };
}

export function isPaidPlan(plan: PlanId): boolean {
  return plan === "plus" || plan === "pro";
}
