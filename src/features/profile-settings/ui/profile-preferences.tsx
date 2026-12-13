"use client";

import { useQuery } from "@tanstack/react-query";

import {
  accountQueries,
  subscriptionAction,
  type SettingKey,
} from "@/entities/account";
import { useProfileMutations } from "@/features/profile-settings/api/mutations";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/shared/ui/menu";
import { Switch } from "@/shared/ui/switch";

const SETTING_KEYS: readonly SettingKey[] = ["lang", "theme", "model", "where"];

export interface ProfilePreferencesProps {
  className?: string;
}

/**
 * Нижняя часть левой колонки профиля (`Profile.dc.html`):
 * полоски лимитов, строка продления и кнопка тарифа без рамки-карточки,
 * разделитель и единая секция «Общие» с 4 поповер-селектами и 2 тумблерами.
 */
export function ProfilePreferences({ className }: ProfilePreferencesProps) {
  const { data: account } = useQuery(accountQueries.profile());
  const { data: settings } = useQuery(accountQueries.settings());

  const openPlansModal = useProfileSettingsStore(
    (state) => state.openPlansModal
  );

  const { updateSettingChoice, toggleNotification } = useProfileMutations();

  if (!account || !settings) {
    return null;
  }

  const subAction = subscriptionAction(account.plan);

  return (
    <div className={cn("flex flex-col gap-[var(--space-4)]", className)}>
      <div className="flex flex-col gap-[var(--space-2-5)]">
        {account.usage.map((meter) => (
          <div key={meter.label}>
            <div className="flex items-baseline gap-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)]">
              <span className="flex-1 text-ink-body">{meter.label}</span>
              <span className="text-subtle tabular-nums">{meter.value}</span>
            </div>
            <div className="mt-[var(--space-1)] h-[var(--space-1)] rounded-2xs bg-fill">
              <span
                className={cn(
                  "block h-full rounded-2xs",
                  meter.tone === "warning" ? "bg-wait" : "bg-accent"
                )}
                style={{
                  width: `${Math.min(100, Math.max(0, meter.percent))}%`,
                }}
              />
            </div>
          </div>
        ))}

        {account.renewal ? (
          <div className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {account.renewal}
          </div>
        ) : null}

        <Button
          variant={subAction.tone === "primary" ? "primary" : "outline"}
          className="w-full justify-center"
          onClick={openPlansModal}
        >
          {subAction.label}
        </Button>
      </div>

      <hr className="m-0 h-px w-full shrink-0 border-0 bg-line" />

      <div className="flex flex-col gap-[var(--space-2)]">
        <div className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
          Общие
        </div>
        <div className="flex flex-col">
          {SETTING_KEYS.map((key) => {
            const label = settings.labels[key];
            const currentValue = settings[key];
            const isAuto = currentValue === "Auto";

            return (
              <div
                key={key}
                className="flex min-h-[var(--row-h)] items-center gap-[var(--space-2)]"
              >
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] text-ink">
                  {label}
                </span>
                <Menu>
                  <MenuTrigger
                    aria-label={`${label}: ${currentValue}`}
                    className="box-border inline-flex h-[var(--seg-h)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill border border-transparent bg-transparent px-[var(--space-1-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-ink-body hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent active:bg-selected"
                  >
                    {isAuto ? (
                      <span className="inline-flex">
                        <Icon name="quick-actions" size="md" />
                      </span>
                    ) : null}
                    {currentValue}
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className="text-subtle"
                    />
                  </MenuTrigger>
                  <MenuContent
                    side="bottom"
                    align="end"
                    sideOffset={6}
                    className="w-[var(--popover-w)]"
                  >
                    <MenuRadioGroup
                      value={currentValue}
                      onValueChange={(value) => updateSettingChoice(key, value)}
                    >
                      {settings.choices[key].map((choice) => (
                        <MenuRadioItem key={choice} value={choice}>
                          {choice}
                        </MenuRadioItem>
                      ))}
                    </MenuRadioGroup>
                  </MenuContent>
                </Menu>
              </div>
            );
          })}

          {settings.notices.map((notice) => (
            <div
              key={notice.key}
              className="flex min-h-[var(--row-h)] items-center gap-[var(--space-2)]"
            >
              <span className="min-w-0 flex-1 text-[length:var(--text-base)] text-ink">
                {notice.label}
              </span>
              <Switch
                checked={settings[notice.key]}
                aria-label={notice.label}
                onCheckedChange={() => toggleNotification(notice.key)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
