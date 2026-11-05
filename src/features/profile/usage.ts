import { formatGrouped } from "@/features/profile/format";
import type { Billing, PlanId } from "@/features/profile/tariff";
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

/** Потолки макета. Бизнес строго между Pro и Командой. */
const LIMITS: Record<PlanId, UsageNumbers> = {
  free: { messages: 500, runs: 10, sources: 1 },
  pro: { messages: 5000, runs: 200, sources: 20 },
  business: { messages: 10000, runs: 400, sources: 35 },
  team: { messages: 25000, runs: 1000, sources: 50 },
};

/**
 * Расход демо-месяца. На Free сообщения нарочно близко к потолку:
 * 1 284 из 500 выглядели бы как ошибка макета.
 */
const USED: Record<PlanId, UsageNumbers> = {
  free: { messages: 462, runs: 8, sources: 0.6 },
  pro: { messages: 1284, runs: 8, sources: 0.6 },
  business: { messages: 1284, runs: 8, sources: 0.6 },
  team: { messages: 1284, runs: 8, sources: 0.6 },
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
    meter("Запуски графов", used.runs, limits.runs),
    meter("Источники", used.sources, limits.sources, "ГБ"),
  ];
}

export function renewalLabel(plan: PlanId, billing: Billing): string {
  if (plan === "free") return "Лимиты обновятся 1 декабря";
  return `Следующее списание 3 декабря · ${planPrice(planById(plan), billing)}`;
}

export function subscriptionAction(plan: PlanId): {
  label: string;
  tone: "primary" | "line";
} {
  return plan === "free"
    ? { label: "Улучшить тариф", tone: "primary" }
    : { label: "Управлять подпиской", tone: "line" };
}
