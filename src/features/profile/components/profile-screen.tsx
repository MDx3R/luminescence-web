"use client";

import { ProfileActivity } from "@/features/profile/components/profile-activity";
import { ProfileIdentity } from "@/features/profile/components/profile-identity";
import { ProfileStats } from "@/features/profile/components/profile-stats";

/** Профиль: слева кто вы и лимиты, справа активность и статистика. */
export function ProfileScreen() {
  return (
    <div className="bg-background h-full overflow-y-auto">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start gap-10 px-6 py-7 min-[960px]:grid-cols-[272px_minmax(0,1fr)] min-[960px]:gap-14 min-[960px]:px-10">
        <ProfileIdentity />
        <div className="min-w-0">
          <ProfileActivity />
          <div className="h-7" />
          <ProfileStats />
        </div>
      </div>
    </div>
  );
}
