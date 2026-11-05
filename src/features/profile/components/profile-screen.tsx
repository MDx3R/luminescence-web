"use client";

import { ProfileActivity } from "@/features/profile/components/profile-activity";
import { ProfileIdentity } from "@/features/profile/components/profile-identity";
import { ProfileStats } from "@/features/profile/components/profile-stats";
import { TariffDialog } from "@/features/profile/components/tariff-dialog";

/** Профиль: слева кто вы и лимиты, справа активность и статистика. */
export function ProfileScreen() {
  return (
    <div className="h-full overflow-y-auto bg-background min-[960px]:overflow-hidden">
      <div className="mx-auto grid h-full w-full max-w-[1200px] grid-cols-1 gap-10 px-6 py-7 min-[960px]:grid-cols-[272px_minmax(0,1fr)] min-[960px]:gap-14 min-[960px]:overflow-hidden min-[960px]:px-10 min-[960px]:py-0">
        <div className="min-[960px]:overflow-y-auto min-[960px]:pt-7 min-[960px]:pb-6">
          <ProfileIdentity />
        </div>
        <div className="min-w-0 min-[960px]:overflow-y-auto min-[960px]:pt-7 min-[960px]:pb-6">
          <ProfileActivity />
          <div className="h-7" />
          <ProfileStats />
        </div>
      </div>
      <TariffDialog />
    </div>
  );
}
