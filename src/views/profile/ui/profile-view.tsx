"use client";

import {
  PaymentsHistoryDialog,
  ProfileAnalytics,
  ProfileIdentityEditor,
  ProfilePreferences,
  TariffPlansDialog,
} from "@/features/profile-settings";

/**
 * Экран «Профиль» (`Profile.dc.html`):
 * без верхней шапки — сразу прокручиваемая двухколоночная сетка `profile-w: 1200px`
 * с левой колонкой `profile-side-w: 272px` (аватар, имя, лимиты и общие настройки),
 * правой аналитикой (теплокарта `Activity` и все три блока `Chart`) и модальными окнами.
 */
export function ProfileView() {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-bg">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto box-border grid w-full max-w-[var(--profile-w)] grid-cols-[var(--profile-side-w)_minmax(0,1fr)] items-start gap-[var(--space-14)] px-[var(--space-10)] py-[var(--space-6)]">
          <aside
            aria-label="Профиль"
            className="flex flex-col gap-[var(--space-4)]"
          >
            <ProfileIdentityEditor />
            <ProfilePreferences />
          </aside>

          <div className="min-w-0">
            <ProfileAnalytics />
          </div>
        </div>
      </div>

      <TariffPlansDialog />
      <PaymentsHistoryDialog />
    </div>
  );
}
