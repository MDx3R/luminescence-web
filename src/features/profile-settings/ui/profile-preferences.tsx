"use client";

import { useQuery } from "@tanstack/react-query";

import {
  accountQueries,
  isPaidPlan,
  subscriptionAction,
  type SettingKey,
} from "@/entities/account";
import { useProfileMutations } from "@/features/profile-settings/api/mutations";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Field } from "@/shared/ui/field";
import { NativeSelect } from "@/shared/ui/native-select";
import { Switch } from "@/shared/ui/switch";

const SETTING_KEYS: readonly SettingKey[] = ["lang", "theme", "model", "where"];

export interface ProfilePreferencesProps {
  className?: string;
}

/**
 * Левая колонка профиля: карточка подписки с лимитами, кнопкой тарифов и истории платежей,
 * а также общие настройки и переключатели уведомлений.
 */
export function ProfilePreferences({ className }: ProfilePreferencesProps) {
  const { data: account } = useQuery(accountQueries.profile());
  const { data: settings } = useQuery(accountQueries.settings());

  const openPlansModal = useProfileSettingsStore(
    (state) => state.openPlansModal
  );
  const setPaymentsModalOpen = useProfileSettingsStore(
    (state) => state.setPaymentsModalOpen
  );

  const { updateSettingChoice, toggleNotification } = useProfileMutations();

  if (!account || !settings) {
    return null;
  }

  const subAction = subscriptionAction(account.plan);

  return (
    <div className={cn("flex flex-col gap-[var(--space-5)]", className)}>
      <section
        aria-label="Подписка и лимиты"
        className="flex flex-col gap-[var(--space-3)] rounded-lg border border-line bg-surface p-[var(--space-4)]"
      >
        <div className="flex items-center justify-between gap-[var(--space-2)]">
          <span className="text-[length:var(--text-sm)] font-semibold text-ink">
            Подписка
          </span>
          <Chip variant="plan" paid={isPaidPlan(account.plan)}>
            {account.plan.toUpperCase()}
          </Chip>
        </div>

        <div className="flex flex-col gap-[var(--space-2)]">
          {account.usage.map((meter) => (
            <div
              key={meter.label}
              className="flex flex-col gap-[var(--space-1)]"
            >
              <div className="flex items-center justify-between text-[length:var(--text-xs)]">
                <span className="text-muted">{meter.label}</span>
                <span className="text-subtle tabular-nums">{meter.value}</span>
              </div>
              <div className="h-[var(--space-1)] overflow-hidden rounded-2xs bg-fill">
                <div
                  className={cn(
                    "h-full rounded-2xs",
                    meter.tone === "warning" ? "bg-amber" : "bg-accent"
                  )}
                  style={{
                    width: `${Math.min(100, Math.max(0, meter.percent))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {account.renewal ? (
          <div className="text-[length:var(--text-xs)] text-subtle">
            {account.renewal}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-[var(--space-2)] pt-[var(--space-1)]">
          <Button
            variant={subAction.tone === "primary" ? "primary" : "outline"}
            size="sm"
            onClick={openPlansModal}
          >
            {subAction.label}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPaymentsModalOpen(true)}
          >
            История платежей
          </Button>
        </div>
      </section>

      <section
        aria-label="Общие настройки"
        className="flex flex-col gap-[var(--space-3)]"
      >
        <h2 className="m-0 text-[length:var(--text-sm)] font-semibold text-ink">
          Общие
        </h2>
        <div className="flex flex-col gap-[var(--space-2-5)]">
          {SETTING_KEYS.map((key) => (
            <Field
              key={key}
              label={settings.labels[key]}
              htmlFor={`profile-setting-${key}`}
            >
              <NativeSelect
                id={`profile-setting-${key}`}
                size="sm"
                value={settings[key]}
                onChange={(event) =>
                  updateSettingChoice(key, event.target.value)
                }
              >
                {settings.choices[key].map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ))}
        </div>
      </section>

      <section
        aria-label="Уведомления"
        className="flex flex-col gap-[var(--space-2)]"
      >
        <h2 className="m-0 text-[length:var(--text-sm)] font-semibold text-ink">
          Уведомления
        </h2>
        <div className="flex flex-col gap-[var(--space-1)]">
          {settings.notices.map((notice) => (
            <Switch
              key={notice.key}
              checked={settings[notice.key]}
              label={notice.label}
              onCheckedChange={() => toggleNotification(notice.key)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
