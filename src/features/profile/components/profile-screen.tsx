"use client";

import { ProfileActivity } from "@/features/profile/components/profile-activity";
import { ProfileIdentity } from "@/features/profile/components/profile-identity";
import { ProfileStats } from "@/features/profile/components/profile-stats";

/**
 * Профиль артборда: слева кто вы и общие настройки, справа активность
 * и статистика. Окна иконки и тарифов в этом кадре закрыты.
 * Колонка 272, потолок 1200 и зазор 56 в токенах не названы.
 */
export function ProfileScreen() {
  return (
    <div className="h-full overflow-hidden bg-background text-ink">
      <div className="mx-auto grid h-full w-full grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 px-10 pt-6">
        <ProfileIdentity />
        <div className="min-h-0 min-w-0 overflow-y-auto pb-6">
          <ProfileActivity />
          <div className="h-6" />
          <ProfileStats />
        </div>
      </div>
    </div>
  );
}
