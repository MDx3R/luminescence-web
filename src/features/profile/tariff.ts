import { formatGrouped, formatWholeRubles } from "@/features/profile/format";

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

/** Потолки, которые карточка умеет сравнивать стрелкой. */
type Quota = {
  messages: number;
  runs: number;
  storageGb: number;
};

/** То, что не сводится к числу: на текущем плане это «уже есть», на чужом — прибавка или потеря. */
type Extra = "library" | "parallel" | "folders" | "team" | "members";

const EXTRA_LABEL: Record<Extra, string> = {
  library: "Агенты из библиотеки",
  parallel: "Параллельные агенты",
  folders: "Общие папки и источники",
  team: "Агенты для команды",
  members: "Управление участниками",
};

export type Plan = {
  id: PlanId;
  name: string;
  /** Цена за месяц без скидки. У Free — 0, у Teams цены нет. */
  monthly: number | null;
  quota: Quota;
  extras: readonly Extra[];
};

export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    quota: { messages: 500, runs: 10, storageGb: 1 },
    extras: ["library"],
  },
  {
    id: "plus",
    name: "Plus",
    monthly: 990,
    quota: { messages: 2500, runs: 100, storageGb: 10 },
    extras: ["library"],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 1990,
    quota: { messages: 5000, runs: 200, storageGb: 20 },
    extras: ["parallel"],
  },
  {
    id: "teams",
    name: "Teams",
    monthly: null,
    quota: { messages: 5000, runs: 200, storageGb: 20 },
    extras: ["parallel", "folders", "team", "members"],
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

/** Годовая цена за месяц: ровно −20% от месячной, без округления до десятка. */
export function yearlyMonthlyPrice(monthly: number): number {
  return (monthly * 4) / 5;
}

/** Цена на карточке: за месяц, со скидкой если выбран год. Пусто, если цены нет. */
export function planPrice(plan: Plan, billing: Billing): string {
  if (plan.monthly === null) return "";
  if (plan.monthly === 0) return "0 ₽";
  const amount =
    billing === "year" ? yearlyMonthlyPrice(plan.monthly) : plan.monthly;
  return formatWholeRubles(amount);
}

/** Месячная цена до скидки. На годовой карточке её зачёркивают рядом со скидкой. */
function listPrice(plan: Plan, billing: Billing): string {
  if (billing !== "year" || plan.monthly === null || plan.monthly === 0) {
    return "";
  }
  return formatWholeRubles(plan.monthly);
}

export type PlanCardAction =
  "current" | "primary" | "link" | "discuss" | "none";

/** Что уже входит, либо одна перемена относительно текущего плана. */
export type PlanLine =
  | { key: string; kind: "have"; text: string }
  | {
      key: string;
      kind: "shift";
      label: string;
      from: string;
      to: string;
      up: boolean;
    }
  | { key: string; kind: "gain" | "loss" | "note"; text: string };

export type PlanCard = {
  id: PlanId;
  name: string;
  price: string;
  /** Зачёркнутая цена до скидки. Пусто, пока скидки на карточке нет. */
  listPrice: string;
  period: string;
  /** «Уже есть» у текущего плана, «Что изменится» у остальных. */
  linesLabel: string;
  lines: readonly PlanLine[];
  /** Pro подсвечен, когда на него можно перейти: рамка и чёрная кнопка вместе. */
  highlighted: boolean;
  action: PlanCardAction;
  cta: string;
};

function count(value: number): string {
  return formatGrouped(value);
}

function gigabytes(value: number): string {
  return `${count(value)} ГБ`;
}

/** Четыре короткие строки того, что у человека уже есть. Не сравнение. */
function ownedLines(plan: Plan): PlanLine[] {
  const lines: PlanLine[] = [
    {
      key: "messages",
      kind: "have",
      text: `${count(plan.quota.messages)} сообщений в месяц`,
    },
    {
      key: "runs",
      kind: "have",
      text: `${count(plan.quota.runs)} запусков графов`,
    },
    {
      key: "storage",
      kind: "have",
      text: `${gigabytes(plan.quota.storageGb)} источников`,
    },
  ];
  if (plan.id === "teams") {
    lines.push({
      key: "team",
      kind: "have",
      text: "Папки, агенты и участники",
    });
    return lines;
  }
  const lead =
    plan.extras.find((extra) => extra !== "library") ?? plan.extras[0];
  if (lead) {
    lines.push({ key: lead, kind: "have", text: EXTRA_LABEL[lead] });
  }
  return lines;
}

function quotaShifts(current: Plan, target: Plan): PlanLine[] {
  const rows: {
    key: string;
    label: string;
    from: number;
    to: number;
    unit?: string;
  }[] = [
    {
      key: "messages",
      label: "Сообщения",
      from: current.quota.messages,
      to: target.quota.messages,
    },
    {
      key: "runs",
      label: "Запуски",
      from: current.quota.runs,
      to: target.quota.runs,
    },
    {
      key: "storage",
      label: "Источники",
      from: current.quota.storageGb,
      to: target.quota.storageGb,
      unit: "ГБ",
    },
  ];
  return rows.flatMap((row) => {
    if (row.from === row.to) return [];
    const paint = (value: number) =>
      row.unit ? `${count(value)} ${row.unit}` : count(value);
    return [
      {
        key: row.key,
        kind: "shift" as const,
        label: row.label,
        from: paint(row.from),
        to: paint(row.to),
        up: row.to > row.from,
      },
    ];
  });
}

/** Библиотечные агенты есть у младших планов и не отличаются от карточки к карточке. */
function featureLines(current: Plan, target: Plan): PlanLine[] {
  const lines: PlanLine[] = [];
  for (const extra of target.extras) {
    if (extra === "library" || current.extras.includes(extra)) continue;
    lines.push({ key: extra, kind: "gain", text: EXTRA_LABEL[extra] });
  }
  for (const extra of current.extras) {
    if (extra === "library" || target.extras.includes(extra)) continue;
    lines.push({ key: extra, kind: "loss", text: EXTRA_LABEL[extra] });
  }
  return lines;
}

/** Больше четырёх перемен на карточку не кладём: лишнее сжимается в одну строку. */
function fitLines(lines: PlanLine[], room: number): PlanLine[] {
  if (room <= 0 || lines.length === 0) return [];
  if (lines.length <= room) return lines;
  if (room > 1) return lines.slice(0, room);
  const keys = new Set(lines.map((line) => line.key));
  const team = ["folders", "team", "members"].some((key) => keys.has(key));
  const parallel = keys.has("parallel");
  const text =
    team && parallel
      ? "Команда и параллельные агенты"
      : team
        ? "Папки, агенты и участники"
        : "Параллельные агенты";
  const kind = lines.every((line) => line.kind === "gain") ? "gain" : "loss";
  return [{ key: "bundle", kind, text }];
}

/**
 * Teams не продаётся строкой цены: на карточке командное, а лимиты названы как у Pro.
 * Остальные планы показывают три потолка и, если влезает, одну возможность.
 */
function changedLines(current: Plan, target: Plan): PlanLine[] {
  if (target.id === "teams") {
    return [
      { key: "folders", kind: "gain", text: EXTRA_LABEL.folders },
      { key: "team", kind: "gain", text: EXTRA_LABEL.team },
      { key: "members", kind: "gain", text: EXTRA_LABEL.members },
      { key: "limits", kind: "note", text: "Лимиты как у Pro" },
    ];
  }
  const shifts = quotaShifts(current, target);
  return [
    ...shifts,
    ...fitLines(featureLines(current, target), 4 - shifts.length),
  ];
}

/** Карточки окна тарифов для текущего плана и выбранной оплаты. */
export function planCards(current: PlanId, billing: Billing): PlanCard[] {
  const currentPlan = planById(current);
  return PLANS.map((plan) => {
    const priced = plan.monthly !== null && plan.monthly > 0;
    const isCurrent = plan.id === current;
    const upgrades = RANK[plan.id] > RANK[current];
    const primary = priced && upgrades && plan.id === "pro";
    const link = priced && !isCurrent && !primary;
    const action: PlanCardAction = isCurrent
      ? "current"
      : plan.id === "teams"
        ? "discuss"
        : primary
          ? "primary"
          : link
            ? "link"
            : "none";
    return {
      id: plan.id,
      name: plan.name,
      price: planPrice(plan, billing),
      listPrice: listPrice(plan, billing),
      period:
        plan.monthly === null
          ? ""
          : plan.monthly === 0
            ? "навсегда"
            : "в месяц",
      linesLabel: isCurrent ? "Уже есть" : "Что изменится",
      lines: isCurrent ? ownedLines(plan) : changedLines(currentPlan, plan),
      highlighted: primary,
      action,
      cta:
        action === "discuss"
          ? "Обсудить"
          : action === "primary" || action === "link"
            ? `Перейти на ${plan.name}`
            : "",
    };
  });
}

export type PaymentQuote = {
  line: string;
  /** Цена без скидки: месяц или двенадцать месяцев. */
  price: string;
  /** Ровно 20% от двенадцати месяцев. У помесячной оплаты пусто. */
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
  const discount = year ? list / 5 : 0;
  const due = list - discount;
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

/**
 * «Перейти на Pro» открывает локальный шаг оплаты, без платёжной страницы.
 * «Обсудить» у Teams цены не имеет и оплату не открывает, но выбирает этот план.
 */
export function chooseTariff(state: TariffState, plan: PlanId): TariffState {
  if (planById(plan).monthly === null) {
    return { ...state, plan, step: "plans", payFor: null };
  }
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
