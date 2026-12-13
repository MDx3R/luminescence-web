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
import { respond } from "@/shared/api/respond";

function fetchAccount(): Promise<ProfileAccount> {
  return respond(PROFILE_ACCOUNT);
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
    }),
  statistics: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "statistics"],
      queryFn: fetchStatistics,
    }),
  payments: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "payments"],
      queryFn: fetchPayments,
    }),
};
