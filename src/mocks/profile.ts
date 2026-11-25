import { INITIAL_AVATAR } from "@/features/profile/avatar";
import {
  accountWithPlan,
  type ProfileAccount,
  type ProfileSettings,
} from "@/features/profile/model";
import { DEMO_ACCOUNT } from "@/mocks/account";

const ACCOUNT_DRAFT: ProfileAccount = {
  name: DEMO_ACCOUNT.name,
  email: DEMO_ACCOUNT.email,
  memberSince: "С нами с октября 2025",
  avatar: INITIAL_AVATAR,
  plan: "free",
  usage: [],
  renewal: "",
};

/** Снимок аккаунта с артборда. Запрос отдаёт копию, этот объект не правят. */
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
