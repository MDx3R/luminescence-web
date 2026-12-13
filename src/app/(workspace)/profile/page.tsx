import {
  type DehydratedState,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { Suspense } from "react";

import { accountQueries } from "@/entities/account";
import { makeQueryClient } from "@/shared/api/query-client";
import { ProfileView } from "@/views/profile";

/**
 * Снимок профиля кэшируется: запрос ставит метку времени, а пререндер
 * иначе видит её как текущие часы.
 */
async function prefetchProfile(): Promise<DehydratedState> {
  "use cache";
  const queryClient = makeQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(accountQueries.profile()),
    queryClient.prefetchQuery(accountQueries.settings()),
    queryClient.prefetchQuery(accountQueries.activity()),
    queryClient.prefetchQuery(accountQueries.statistics()),
    queryClient.prefetchQuery(accountQueries.payments()),
  ]);
  return dehydrate(queryClient);
}

/** Профиль. Списки и статистика приходят готовыми, браузер их не запрашивает снова. */
export default async function ProfilePage() {
  return (
    <HydrationBoundary state={await prefetchProfile()}>
      <Suspense>
        <ProfileView />
      </Suspense>
    </HydrationBoundary>
  );
}
