import { queryOptions } from "@tanstack/react-query";

import {
  mockProfileActivity,
  mockProfileStatistics,
  PROFILE_ACCOUNT,
  PROFILE_PAYMENTS,
  PROFILE_SETTINGS,
} from "@/entities/account/api/mocks/account";
import type {
  ProfileAccount,
  ProfileSettings,
} from "@/entities/account/model/account";
import { AVATAR_HUES } from "@/entities/account/model/avatar";
import type {
  ProfileActivity,
  ProfileStatisticsBundle,
} from "@/entities/account/model/statistics";
import type { PaymentRecord } from "@/entities/account/model/tariff";
import { isApiEnabled } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { DEMO_NOW, getNow } from "@/shared/lib/clock";

/** Ответ `GET /api/v1/account/profile`. */
export interface ApiAccountProfileDto {
  user_id: string;
  name: string;
  email: string;
  member_since?: string | null;
  avatar?: {
    kind?: string | null;
    letter?: string | null;
    hue?: string | number | null;
  } | null;
}

function resolveAvatarHueIndex(
  hue: string | number | null | undefined
): number {
  if (typeof hue === "number" && hue >= 0 && hue < AVATAR_HUES.length) {
    return hue;
  }
  if (typeof hue === "string") {
    const idx = AVATAR_HUES.findIndex((item) => item.tone === hue);
    if (idx >= 0) return idx;
  }
  return PROFILE_ACCOUNT.avatar.hue;
}

async function fetchAccount(): Promise<ProfileAccount> {
  if (!isApiEnabled()) {
    return respond(PROFILE_ACCOUNT);
  }
  const dto = await apiRequest<ApiAccountProfileDto>("/api/v1/account/profile");
  const displayName = dto.name.trim() || PROFILE_ACCOUNT.name;
  return {
    ...PROFILE_ACCOUNT,
    name: displayName,
    email: dto.email.trim() || PROFILE_ACCOUNT.email,
    memberSince: dto.member_since || PROFILE_ACCOUNT.memberSince,
    avatar: {
      ...PROFILE_ACCOUNT.avatar,
      kind:
        dto.avatar?.kind === "glyph" ||
        dto.avatar?.kind === "emoji" ||
        dto.avatar?.kind === "photo"
          ? dto.avatar.kind
          : "letter",
      letter:
        dto.avatar?.letter?.trim() ||
        displayName.slice(0, 1).toUpperCase() ||
        "Д",
      hue: resolveAvatarHueIndex(dto.avatar?.hue),
    },
  };
}

function fetchSettings(): Promise<ProfileSettings> {
  return respond(PROFILE_SETTINGS);
}

function fetchActivity(): Promise<ProfileActivity> {
  return respond(mockProfileActivity());
}

function fetchStatistics(): Promise<ProfileStatisticsBundle> {
  return respond(mockProfileStatistics());
}

function fetchPayments(): Promise<PaymentRecord[]> {
  return respond([...PROFILE_PAYMENTS]);
}

export const accountQueries = {
  all: () => ["account"] as const,
  profile: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "profile"],
      queryFn: fetchAccount,
    }),
  settings: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "settings"],
      queryFn: fetchSettings,
    }),
  activity: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "activity"],
      queryFn: fetchActivity,
      // При подмене часов в Playwright (`page.clock.install`) пересчитываем
      // активность от тестовой даты поверх SSR-снимка; на стенде не перезапрашиваем.
      refetchOnMount: () => (getNow() !== DEMO_NOW ? "always" : false),
    }),
  statistics: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "statistics"],
      queryFn: fetchStatistics,
      // При подмене часов в Playwright (`page.clock.install`) пересчитываем
      // статистику от тестовой даты поверх SSR-снимка; на стенде не перезапрашиваем.
      refetchOnMount: () => (getNow() !== DEMO_NOW ? "always" : false),
    }),
  payments: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "payments"],
      queryFn: fetchPayments,
    }),
};
