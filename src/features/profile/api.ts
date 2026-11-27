import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import type { ProfileAccount, ProfileSettings } from "@/features/profile/model";
import {
  profileActivity,
  profileStatistics,
  type ProfileActivity,
  type ProfilePeriod,
  type ProfileStatistics,
} from "@/features/profile/statistics";
import { PROFILE_ACCOUNT, PROFILE_SETTINGS } from "@/mocks/profile";
import { respond } from "@/mocks/respond";

export type ProfileStatisticsBundle = Record<ProfilePeriod, ProfileStatistics>;

function fetchAccount(): Promise<ProfileAccount> {
  return respond(PROFILE_ACCOUNT);
}

function fetchSettings(): Promise<ProfileSettings> {
  return respond(PROFILE_SETTINGS);
}

function fetchActivity(): Promise<ProfileActivity> {
  return respond(profileActivity());
}

function fetchStatistics(): Promise<ProfileStatisticsBundle> {
  return respond({
    days: profileStatistics("days"),
    months: profileStatistics("months"),
  });
}

export const profileQueries = {
  all: () => ["profile"] as const,
  account: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), "account"],
      queryFn: fetchAccount,
    }),
  settings: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), "settings"],
      queryFn: fetchSettings,
    }),
  activity: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), "activity"],
      queryFn: fetchActivity,
    }),
  statistics: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), "statistics"],
      queryFn: fetchStatistics,
    }),
};

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useCallback(
    (update: (account: ProfileAccount) => ProfileAccount) => {
      queryClient.setQueryData(profileQueries.account().queryKey, (account) =>
        account ? update(account) : account
      );
    },
    [queryClient]
  );
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useCallback(
    (update: (settings: ProfileSettings) => ProfileSettings) => {
      queryClient.setQueryData(
        profileQueries.settings().queryKey,
        (settings) => (settings ? update(settings) : settings)
      );
    },
    [queryClient]
  );
}
