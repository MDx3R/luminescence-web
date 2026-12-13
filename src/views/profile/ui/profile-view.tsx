"use client";

import {
  PaymentsHistoryDialog,
  ProfileAnalytics,
  ProfileIdentityEditor,
  ProfilePreferences,
  TariffPlansDialog,
} from "@/features/profile-settings";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell";

/**
 * Экран «Профиль» (`Profile.dc.html`):
 * двухколоночная сетка `profile-w: 1200px` с левой колонкой `profile-side-w: 272px`
 * (аватар, имя, подписка и общие настройки), правой аналитикой (теплокарта `Activity`
 * и графики `Chart`) и модальными окнами тарифов (`modal-wide-w: 1040px`) и истории платежей.
 */
export function ProfileView() {
  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceShellStore((state) => state.toggleSidebar);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-bg">
      <WorkspaceHeader
        ariaLabel="Профиль"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        icon="circle-user"
        title="Профиль"
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto box-border grid w-full max-w-[var(--profile-w)] grid-cols-[var(--profile-side-w)_minmax(0,1fr)] items-start gap-[var(--space-14)] px-[var(--space-10)] py-[var(--space-6)]">
          <aside
            aria-label="Личность и общие настройки"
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
