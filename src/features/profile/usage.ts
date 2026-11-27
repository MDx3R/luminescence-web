import { formatGrouped } from "@/features/profile/format";
import type { PlanId } from "@/features/profile/tariff";
import { planById, planPrice } from "@/features/profile/tariff";

export type UsageTone = "accent" | "warning";

export type UsageMeter = {
  label: string;
  value: string;
  percent: number;
  tone: UsageTone;
};

type UsageNumbers = {
  messages: number;
  runs: number;
  sources: number;
};

/** Потолки полосок. У Teams сообщения и запуски как у Pro, выше только источники. */
const LIMITS: Record<PlanId, UsageNumbers> = {
  free: { messages: 500, runs: 10, sources: 1 },
  plus: { messages: 2000, runs: 50, sources: 5 },
  pro: { messages: 5000, runs: 200, sources: 20 },
  enterprise: { messages: 5000, runs: 200, sources: 50 },
};

/**
 * Расход демо-месяца. На Free сообщения нарочно близко к потолку:
 * 1 284 из 500 выглядели бы как ошибка макета.
 */
const USED: Record<PlanId, UsageNumbers> = {
  free: { messages: 462, runs: 8, sources: 0.6 },
  plus: { messages: 1284, runs: 8, sources: 0.6 },
  pro: { messages: 1284, runs: 8, sources: 0.6 },
  enterprise: { messages: 1284, runs: 8, sources: 0.6 },
};

function meter(
  label: string,
  used: number,
  limit: number,
  unit?: string
): UsageMeter {
  const percent = Math.min(100, Math.round((used / limit) * 100));
  const value = unit
    ? `${String(used).replace(".", ",")} из ${limit} ${unit}`
    : `${formatGrouped(used)} из ${formatGrouped(limit)}`;
  return {
    label,
    value,
    percent,
    tone: percent >= 90 ? "warning" : "accent",
  };
}

/** Три полоски слева: сообщения, запуски графов, источники. */
export function profileUsage(plan: PlanId): UsageMeter[] {
  const used = USED[plan];
  const limits = LIMITS[plan];
  return [
    meter("Сообщения", used.messages, limits.messages),
    meter("Запуски агентов", used.runs, limits.runs),
    meter("Источники", used.sources, limits.sources, "ГБ"),
  ];
}

/** Дата списания на странице. Год в окне тарифов на эту строку не влияет. */
export function renewalLabel(plan: PlanId): string {
  if (plan === "free") return "Лимиты обновятся 1 декабря";
  if (plan === "enterprise") return "Договор с организацией";
  const price = planPrice(planById(plan), "month");
  return `Следующее списание 3 декабря · ${price} в месяц`;
}

export function subscriptionAction(plan: PlanId): {
  label: string;
  tone: "primary" | "line";
} {
  return plan === "free"
    ? { label: "Улучшить тариф", tone: "primary" }
    : { label: "Управлять подпиской", tone: "line" };
}
