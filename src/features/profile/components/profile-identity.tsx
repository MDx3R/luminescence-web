"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Switch } from "@/components/ui/switch";
import {
  profileQueries,
  useUpdateAccount,
  useUpdateSettings,
} from "@/features/profile/api";
import { avatarLetters } from "@/features/profile/avatar";
import {
  applyChoice,
  savedName,
  toggleNotice,
  type SettingKey,
} from "@/features/profile/model";
import { useProfileStore } from "@/features/profile/store";
import { planById } from "@/features/profile/tariff";
import { subscriptionAction } from "@/features/profile/usage";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

const SETTING_KEYS: readonly SettingKey[] = ["lang", "theme", "model", "where"];

/** Кто вы, лимиты и настройки, которые действуют на всех экранах. */
export function ProfileIdentity() {
  const { data: account } = useQuery(profileQueries.account());
  const { data: settings } = useQuery(profileQueries.settings());
  const updateAccount = useUpdateAccount();
  const updateSettings = useUpdateSettings();
  const editing = useProfileStore((state) => state.editing);
  const draftName = useProfileStore((state) => state.draftName);
  const beginRename = useProfileStore((state) => state.beginRename);
  const setDraftName = useProfileStore((state) => state.setDraftName);
  const cancelRename = useProfileStore((state) => state.cancelRename);
  const finishRename = useProfileStore((state) => state.finishRename);
  const openSetting = useProfileStore((state) => state.openSetting);
  const toggleSetting = useProfileStore((state) => state.toggleSetting);
  const closeSetting = useProfileStore((state) => state.closeSetting);
  const openTariffs = useProfileStore((state) => state.openTariffs);
  const showToast = useToastStore((state) => state.showToast);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openSetting) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (settingsRef.current?.contains(target)) return;
      closeSetting();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openSetting, closeSetting]);

  if (!account || !settings) return null;

  const action = subscriptionAction(account.plan);
  const nextName = savedName(draftName);
  const commitName = () => {
    if (!nextName) return;
    updateAccount((current) => ({ ...current, name: nextName }));
    finishRename();
    showToast("Имя изменено", undefined, "bottom");
  };

  return (
    <aside aria-label="Профиль" className="flex min-w-0 flex-col">
      <div className="relative w-fit">
        <button
          type="button"
          aria-label="Сменить аватар"
          className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-accent-tint p-4 text-doc-title text-accent"
        >
          {avatarLetters(account.avatar, account.name)}
        </button>
        <IconButton
          label="Сменить аватар"
          tooltipSide="right"
          size="sm"
          className="absolute -right-0.5 -bottom-0.5 rounded-full border border-border-strong bg-surface"
        >
          <Icon name="image" size="md" />
        </IconButton>
      </div>
      <div className="mt-4 flex h-row-h items-center gap-1">
        {editing ? (
          <>
            <input
              aria-label="Имя"
              value={draftName}
              autoFocus
              onChange={(event) => setDraftName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitName();
                }
                if (event.key === "Escape") {
                  event.stopPropagation();
                  cancelRename();
                }
              }}
              className="h-row-h min-w-10 border-0 bg-transparent text-doc-title text-ink outline-none"
            />
            <IconButton
              label="Сохранить"
              tooltip="Сохранить · Enter"
              tooltipSide="top"
              size="md"
              disabled={nextName === null}
              // Trigger забирает disabled и не ставит его на кнопку.
              render={<button type="button" disabled={nextName === null} />}
              onClick={commitName}
              className="text-link"
            >
              <Icon name="check" size="md" />
            </IconButton>
          </>
        ) : (
          <>
            <h1 className="text-doc-title text-ink">{account.name}</h1>
            <IconButton
              label="Изменить имя"
              tooltipSide="top"
              size="md"
              onClick={() => beginRename(account.name)}
            >
              <Icon name="pencil" size="md" />
            </IconButton>
          </>
        )}
      </div>
      <p className="mt-0.5 text-base text-subtle-foreground">{account.email}</p>
      <div className="mt-2 flex items-center gap-2 text-ui-meta text-subtle-foreground">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2",
            account.plan === "free"
              ? "bg-separator text-muted-foreground"
              : "bg-accent-tint text-link"
          )}
        >
          {planById(account.plan).name}
        </span>
        <span>{account.memberSince}</span>
      </div>
      <div className="mt-5 flex flex-col gap-2">
        {account.usage.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline gap-1.5 text-ui-row">
              <span className="min-w-0 flex-1 text-ink">{row.label}</span>
              <span className="text-subtle-foreground tabular-nums">
                {row.value}
              </span>
            </div>
            {/* Высота space-1, зазор space-1.5. Радиуса 2px нет: pill на этой высоте даёт те же торцы. */}
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-hover">
              <div
                className={cn(
                  "h-full",
                  row.tone === "warning" ? "bg-warning" : "bg-accent"
                )}
                style={{ width: `${row.percent}%` }}
              />
            </div>
          </div>
        ))}
        <p className="text-ui-meta text-subtle-foreground">{account.renewal}</p>
        <Button
          variant={action.tone === "primary" ? "primary" : "outline"}
          className={cn(
            "h-row-h w-full px-3 text-ui-row",
            action.tone === "primary" && "bg-ink text-on-ink hover:bg-ink"
          )}
          onClick={openTariffs}
        >
          {action.label}
        </Button>
      </div>
      <div className="my-5 border-t border-separator" />
      <h2 className="mb-2 text-ui-meta text-subtle-foreground">Общие</h2>
      <div ref={settingsRef} className="flex flex-col">
        {SETTING_KEYS.map((key) => {
          const open = openSetting === key;
          return (
            <div
              key={key}
              className="relative flex min-h-row-h items-center gap-2"
            >
              <span className="min-w-0 flex-1 text-base text-ink">
                {settings.labels[key]}
              </span>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 text-ui-row text-ink hover:bg-hover"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => toggleSetting(key)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeSetting();
                }}
              >
                {settings[key]}
                <Icon
                  name="chevron-down"
                  size="sm"
                  className="text-subtle-foreground"
                />
              </button>
              {open ? (
                <div
                  role="listbox"
                  aria-label={settings.labels[key]}
                  className="absolute top-full right-0 z-popover mt-1 min-w-full rounded-xl border border-border-strong bg-surface p-1 shadow-popover"
                >
                  {settings.choices[key].map((option) => {
                    const selected = option === settings[key];
                    return (
                      <button
                        key={option}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className="flex h-row-h w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-ui-row text-ink hover:bg-hover"
                        onClick={() => {
                          updateSettings((current) =>
                            applyChoice(current, key, option)
                          );
                          closeSetting();
                        }}
                      >
                        <span className="min-w-0 flex-1">{option}</span>
                        {selected ? (
                          <Icon
                            name="check"
                            size="md"
                            className="shrink-0 text-link"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
        {settings.notices.map((notice) => (
          <div key={notice.key} className="flex min-h-row-h items-center gap-2">
            <span className="min-w-0 flex-1 text-base text-ink">
              {notice.label}
            </span>
            <Switch
              checked={settings[notice.key]}
              aria-label={notice.label}
              onCheckedChange={() =>
                updateSettings((current) => toggleNotice(current, notice.key))
              }
            />
          </div>
        ))}
      </div>
    </aside>
  );
}
