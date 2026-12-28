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
import type {
  ProfileActivity,
  ProfileStatisticsBundle,
} from "@/entities/account/model/statistics";
import type { PaymentRecord } from "@/entities/account/model/tariff";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { getAccessToken, getRefreshToken } from "@/shared/api/token-storage";
import { DEMO_NOW, getNow } from "@/shared/lib/clock";

interface LuminaryIdentityDto {
  id: string;
  username: string;
}

async function fetchAccount(): Promise<ProfileAccount> {
  if (!isApiEnabled()) {
    return respond(PROFILE_ACCOUNT);
  }
  if (!getAccessToken() && !getRefreshToken()) {
    return respond(PROFILE_ACCOUNT);
  }
  try {
    const me = await apiRequest<LuminaryIdentityDto>("/users/me");
    const displayName = me.username.includes("@")
      ? me.username.split("@")[0] || me.username
      : me.username;
    return {
      ...PROFILE_ACCOUNT,
      name: displayName,
      email: me.username,
      avatar: {
        ...PROFILE_ACCOUNT.avatar,
        letter: displayName.slice(0, 1).toUpperCase() || "П",
      },
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return respond(PROFILE_ACCOUNT);
    }
    throw error;
  }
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
