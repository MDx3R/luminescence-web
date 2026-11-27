import {
  dehydrate,
  HydrationBoundary,
  type DehydratedState,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { profileQueries } from "@/features/profile/api";
import { ProfileScreen } from "@/features/profile/components/profile-screen";
import { makeQueryClient } from "@/lib/query-client";

/**
 * Снимок профиля кэшируется: запрос ставит метку времени, а пререндер
 * иначе видит её как текущие часы.
 */
async function prefetchProfile(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(profileQueries.account()),
    queryClient.prefetchQuery(profileQueries.settings()),
    queryClient.prefetchQuery(profileQueries.activity()),
    queryClient.prefetchQuery(profileQueries.statistics()),
  ]);
  return dehydrate(queryClient);
}

/** Профиль. Списки и статистика приходят готовыми, браузер их не запрашивает снова. */
export default async function ProfilePage() {
  return (
    <HydrationBoundary state={await prefetchProfile()}>
      <Suspense>
        <ProfileScreen />
      </Suspense>
    </HydrationBoundary>
  );
}
