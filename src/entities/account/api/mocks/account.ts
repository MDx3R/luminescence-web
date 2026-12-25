import {
  accountWithPlan,
  type ProfileAccount,
  type ProfileSettings,
} from "@/entities/account/model/account";
import { INITIAL_AVATAR } from "@/entities/account/model/avatar";
import {
  buildProfileActivity,
  buildProfileStatistics,
  type ProfileActivity,
  type ProfileStatisticsBundle,
} from "@/entities/account/model/statistics";
import type { PaymentRecord } from "@/entities/account/model/tariff";
import { getNow } from "@/shared/lib/clock";

/** Демо-аккаунт: бэкенда нет, имя одно и то же на всех экранах. */
export const DEMO_ACCOUNT = {
  name: "Дмитрий",
  initial: "Д",
  email: "dmitry@university.ru",
  plan: "MVP",
} as const;

/** История платежей демо-аккаунта (на Free списаний ещё не было). */
export const PROFILE_PAYMENTS: readonly PaymentRecord[] = [];

const ACCOUNT_DRAFT: ProfileAccount = {
  name: DEMO_ACCOUNT.name,
  email: DEMO_ACCOUNT.email,
  memberSince: "С нами с октября 2025",
  avatar: INITIAL_AVATAR,
  plan: "free",
  usage: [],
  renewal: "",
  payments: [...PROFILE_PAYMENTS],
};

/** Снимок аккаунта с артборда Profile.dc.html@97e716f. Запрос отдаёт копию, этот объект не правят. */
export const PROFILE_ACCOUNT: ProfileAccount = accountWithPlan(
  ACCOUNT_DRAFT,
  "free"
);

/** Общие настройки и списки их значений. Выбранное лежит рядом со списком. */
export const PROFILE_SETTINGS: ProfileSettings = {
  lang: "Русский",
  theme: "Светлая",
  model: "Auto",
  where: "Без папки",
  notifyWait: true,
  notifyDone: false,
  labels: {
    lang: "Язык интерфейса",
    theme: "Тема",
    model: "Модель по умолчанию",
    where: "Новые чаты",
  },
  choices: {
    lang: ["Русский", "English"],
    theme: ["Светлая", "Как в системе"],
    model: ["Auto", "Claude Opus 5.5", "Claude Sonnet 5.5", "Claude Haiku 5.5"],
    where: ["Без папки", "Последняя папка"],
  },
  notices: [
    { key: "notifyWait", label: "Уведомлять, когда агент ждёт" },
    { key: "notifyDone", label: "Уведомлять о конце запуска" },
  ],
};

/** Строит детерминированную теплокарту активности от часов приложения. */
export function mockProfileActivity(): ProfileActivity {
  return buildProfileActivity(getNow());
}

/** Строит детерминированную статистику за 30 дней и 12 месяцев от часов приложения. */
export function mockProfileStatistics(): ProfileStatisticsBundle {
  const now = getNow();
  return {
    days: buildProfileStatistics("days", now),
    months: buildProfileStatistics("months", now),
  };
}
