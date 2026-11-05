"use client";

import { ChevronDown } from "lucide-react";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HomeSparkIcon } from "@/features/home/components/home-icons";
import {
  AVATAR_EMOJIS,
  AVATAR_GLYPHS,
  AVATAR_HUES,
  AVATAR_MODES,
  avatarEmojiSelected,
  avatarGlyphSelected,
  avatarLetters,
  avatarWithoutPhoto,
  type GlyphId,
} from "@/features/profile/avatar";
import { AvatarFace } from "@/features/profile/components/avatar-face";
import {
  ProfileCameraIcon,
  ProfileCheckIcon,
  ProfilePencilIcon,
  ProfileUploadIcon,
} from "@/features/profile/components/profile-icons";
import {
  profileSegmentItemClass,
  profileSegmentTrackClass,
} from "@/features/profile/segments";
import { useProfileStore } from "@/features/profile/store";
import { planById } from "@/features/profile/tariff";
import {
  profileUsage,
  renewalLabel,
  subscriptionAction,
} from "@/features/profile/usage";
import { cn } from "@/lib/utils";
import { DEMO_ACCOUNT } from "@/mocks/account";
import { useToastStore } from "@/stores/toast";

const SETTINGS = [
  { id: "lang", label: "Язык интерфейса", options: ["Русский", "English"] },
  { id: "theme", label: "Тема", options: ["Светлая", "Как в системе"] },
  {
    id: "model",
    label: "Модель по умолчанию",
    options: [
      "Auto",
      "Claude Opus 5.5",
      "Claude Sonnet 5.5",
      "Claude Haiku 5.5",
    ],
  },
  {
    id: "where",
    label: "Новые чаты",
    options: ["Без папки", "Последняя папка"],
  },
] as const;

type SettingId = (typeof SETTINGS)[number]["id"];

/** Кто вы, лимиты и настройки, которые действуют везде. */
export function ProfileIdentity() {
  const name = useProfileStore((state) => state.name);
  const avatar = useProfileStore((state) => state.avatar);
  const setAvatar = useProfileStore((state) => state.setAvatar);
  const rename = useProfileStore((state) => state.rename);
  const plan = useProfileStore((state) => state.tariff.plan);
  const billing = useProfileStore((state) => state.tariff.billing);
  const openTariffs = useProfileStore((state) => state.openTariffs);
  const showToast = useToastStore((state) => state.showToast);
  const [pickerOpen, setPickerOpen] = useState(false);
  const cameraRef = useRef<HTMLSpanElement>(null);
  const saveTipId = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const [settings, setSettings] = useState<Record<SettingId, string>>({
    lang: "Русский",
    theme: "Светлая",
    model: "Auto",
    where: "Без папки",
  });
  const [switches, setSwitches] = useState({
    notifyWait: true,
    notifyDone: false,
  });
  const usage = profileUsage(plan);
  const action = subscriptionAction(plan);

  const saveName = () => {
    const next = draft.trim();
    if (!next) return;
    rename(next);
    setEditing(false);
    showToast("Имя изменено", undefined, "bottom");
  };

  return (
    <aside aria-label="Профиль" className="flex flex-col">
      <Popover
        open={pickerOpen}
        onOpenChange={(next, details) => {
          const target = details.event.target;
          // Закрытие с подложки приходит раньше click. Камера сама
          // переключает окно, поэтому то же нажатие не открывает его снова.
          if (
            !next &&
            details.reason === "outside-press" &&
            target instanceof Node &&
            cameraRef.current?.contains(target)
          ) {
            details.cancel();
            return;
          }
          // Макет оставляет выбор аватара открытым. Имя, списки, меню и тариф закрываются сами.
          if (!next && details.reason === "escape-key") {
            details.cancel();
            details.allowPropagation();
            return;
          }
          setPickerOpen(next);
        }}
      >
        <div className="relative size-20">
          <PopoverTrigger
            aria-label="Сменить аватар"
            className="cursor-pointer rounded-full"
          >
            <AvatarFace avatar={avatar} name={name} size="profile" />
          </PopoverTrigger>
          <span ref={cameraRef} className="contents">
            <IconButton
              size="sm"
              label="Сменить аватар"
              delay={0}
              tooltipSide="right"
              tooltipSideOffset={8}
              onClick={() => setPickerOpen((open) => !open)}
              className="absolute -right-0.5 -bottom-0.5 box-content rounded-full border border-border-strong bg-surface hover:bg-surface [&_svg]:size-3.5"
            >
              <ProfileCameraIcon />
            </IconButton>
          </span>
          <PopoverContent
            aria-label="Иконка"
            side="bottom"
            align="start"
            sideOffset={8}
            className="w-[296px] p-2 shadow-popover"
          >
            <SegmentedControl
              label="Вид иконки"
              className={profileSegmentTrackClass}
              itemClassName={profileSegmentItemClass}
              value={avatar.kind}
              onValueChange={(kind) => setAvatar({ kind })}
              options={AVATAR_MODES.map((mode) => ({
                value: mode.kind,
                label: mode.label,
              }))}
            />
            {avatar.kind === "letter" && (
              <input
                aria-label="Одна или две буквы"
                maxLength={2}
                value={avatar.letter || avatarLetters(avatar, name)}
                onChange={(event) =>
                  setAvatar({
                    kind: "letter",
                    letter: event.target.value.slice(0, 2),
                  })
                }
                className="mt-2 h-8 w-full rounded-lg border border-input bg-surface px-2.5 py-0 text-body text-foreground uppercase focus:border-transparent focus:outline-2 focus:-outline-offset-1 focus:outline-accent focus:outline-solid"
              />
            )}
            {avatar.kind === "glyph" && (
              <div
                role="radiogroup"
                aria-label="Знак"
                className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
              >
                {(Object.keys(AVATAR_GLYPHS) as GlyphId[]).map((id) => {
                  const [label, path] = AVATAR_GLYPHS[id];
                  const selected = avatarGlyphSelected(avatar, id);
                  return (
                    <Tooltip key={id}>
                      <TooltipTrigger
                        type="button"
                        delay={0}
                        role="radio"
                        aria-checked={selected}
                        aria-label={label}
                        onClick={() =>
                          setAvatar({
                            kind: "glyph",
                            glyph: id,
                            glyphPicked: true,
                          })
                        }
                        className={cn(
                          "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-muted-foreground",
                          selected
                            ? "bg-active text-foreground hover:bg-active"
                            : "hover:bg-separator hover:text-foreground"
                        )}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden
                          className="size-[18px]"
                        >
                          <path d={path} />
                        </svg>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        className="max-w-none leading-[1.3] whitespace-nowrap"
                      >
                        {label}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            )}
            {avatar.kind === "emoji" && (
              <div
                role="radiogroup"
                aria-label="Эмодзи"
                className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
              >
                {AVATAR_EMOJIS.map((emoji) => {
                  const selected = avatarEmojiSelected(avatar, emoji);
                  return (
                    <button
                      key={emoji}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={emoji}
                      onClick={() =>
                        setAvatar({
                          kind: "emoji",
                          emoji,
                          emojiPicked: true,
                        })
                      }
                      className={cn(
                        "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-[17px]",
                        selected
                          ? "bg-active hover:bg-active"
                          : "hover:bg-separator"
                      )}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
            )}
            {avatar.kind === "photo" && !avatar.photo && (
              <button
                type="button"
                onClick={() => setAvatar({ kind: "photo", photo: true })}
                className="mt-2 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] border-[1.5px] border-dashed border-input bg-background px-3 py-3 text-left text-ui hover:border-accent hover:bg-[#F4F4FD]"
              >
                <ProfileUploadIcon className="shrink-0 text-muted-foreground" />
                <span className="flex flex-col">
                  <span>Загрузить фото</span>
                  <span className="text-meta text-subtle-foreground">
                    или перетащите сюда · JPG, PNG
                  </span>
                </span>
              </button>
            )}
            {avatar.kind === "photo" && avatar.photo && (
              <div className="mt-2 flex items-center gap-2.5">
                <AvatarFace
                  avatar={avatar}
                  name={name}
                  size="menu"
                  className="size-10"
                />
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => setAvatar({ kind: "photo", photo: true })}
                  className="box-content h-7 cursor-pointer rounded-lg border border-border-strong bg-surface px-2.5 text-ui hover:bg-chrome"
                >
                  Заменить
                </button>
                <button
                  type="button"
                  onClick={() => setAvatar(avatarWithoutPhoto(avatar))}
                  className="box-content h-7 cursor-pointer rounded-lg border border-border-strong bg-surface px-2.5 text-ui text-danger-icon hover:bg-chrome"
                >
                  Убрать
                </button>
              </div>
            )}
            {avatar.kind !== "photo" && (
              <>
                <div className="my-2 h-px bg-hover" />
                <div
                  role="radiogroup"
                  aria-label="Цвет"
                  className="flex justify-between px-1 py-0.5"
                >
                  {AVATAR_HUES.map((item, index) => {
                    const selected = avatar.hue === index;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={item.label}
                        onClick={() => setAvatar({ hue: index })}
                        className={cn(
                          "size-[18px] cursor-pointer rounded-full",
                          selected
                            ? "shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-foreground)]"
                            : "shadow-[inset_0_0_0_1px_rgb(31_30_29/0.08)]"
                        )}
                        style={{ backgroundColor: item.color }}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </PopoverContent>
        </div>
      </Popover>
      <div className="mt-4 flex h-[30px] items-center gap-1">
        {editing ? (
          <>
            <input
              aria-label="Имя"
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  saveName();
                }
                if (event.key === "Escape") {
                  event.stopPropagation();
                  setEditing(false);
                }
              }}
              className="field-sizing-content h-[30px] max-w-[230px] min-w-10 flex-[0_1_auto] border-0 bg-transparent p-0 text-[22px] font-semibold tracking-[-0.01em] text-foreground caret-accent outline-none"
            />
            {/* disabled остаётся на кнопке, поэтому пустое имя выпадает из табуляции.
                Подсказка — сосед по :hover, как .tip в макете: триггер Tooltip гасит наведение. */}
            <span className="relative inline-flex">
              <button
                type="button"
                aria-label="Сохранить"
                aria-describedby={saveTipId}
                disabled={!draft.trim()}
                onClick={saveName}
                className={cn(
                  iconButtonVariants({ size: "sm" }),
                  "peer size-[26px] text-link hover:text-link disabled:cursor-pointer disabled:opacity-100 disabled:hover:bg-hover [&_svg]:size-3.5"
                )}
              >
                <ProfileCheckIcon />
              </button>
              <span
                id={saveTipId}
                role="tooltip"
                className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-tooltip hidden -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-meta leading-tight font-medium whitespace-nowrap text-background peer-hover:block peer-focus-visible:block"
              >
                Сохранить · Enter
              </span>
            </span>
          </>
        ) : (
          <>
            <h1 className="text-[22px] leading-[30px] font-semibold tracking-[-0.01em]">
              {name}
            </h1>
            <IconButton
              size="sm"
              label="Изменить имя"
              delay={0}
              tooltipSide="top"
              onClick={() => {
                setDraft(name);
                setEditing(true);
              }}
              className="size-[26px] [&_svg]:size-3.5"
            >
              <ProfilePencilIcon />
            </IconButton>
          </>
        )}
      </div>
      <p className="mt-0.5 text-subtle-foreground">{DEMO_ACCOUNT.email}</p>
      <div className="mt-2.5 flex items-center gap-2 text-label text-subtle-foreground">
        <span
          className={cn(
            "inline-flex h-[22px] items-center rounded-full px-[9px] font-medium",
            plan === "free"
              ? "bg-separator text-muted-foreground"
              : "bg-accent-soft text-link"
          )}
        >
          {planById(plan).name}
        </span>
        С нами с октября 2025
      </div>
      <div className="mt-[18px] flex flex-col gap-2.5">
        {usage.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline gap-1.5 text-ui">
              <span className="flex-1 text-body-foreground">{row.label}</span>
              <span className="text-subtle-foreground tabular-nums">
                {row.value}
              </span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-[2px] bg-hover">
              <span
                className={cn(
                  "block h-full rounded-[2px]",
                  row.tone === "warning" ? "bg-warning" : "bg-accent"
                )}
                style={{ width: `${row.percent}%` }}
              />
            </div>
          </div>
        ))}
        <p className="text-label text-subtle-foreground">
          {renewalLabel(plan, billing)}
        </p>
        <Button
          variant={action.tone === "primary" ? "primary" : "outline"}
          className={cn(
            "h-8 rounded-lg",
            action.tone === "primary"
              ? "w-full font-medium hover:bg-body-foreground"
              : // 32px контента, рамка снаружи. Ширина минус px-3 и рамку, чтобы content-box не вылез из колонки.
                "box-content w-[calc(100%-1.5rem-2px)] border-border-strong py-0 hover:bg-chrome"
          )}
          onClick={openTariffs}
        >
          {action.label}
        </Button>
      </div>
      <div className="mt-5 mb-3.5 h-px bg-hover" />
      <h2 className="mb-2 text-meta font-medium text-subtle-foreground">
        Общие
      </h2>
      {SETTINGS.map((setting) => (
        <div key={setting.id} className="flex min-h-9 items-center gap-2">
          <span className="min-w-0 flex-1 text-body">{setting.label}</span>
          <Menu>
            <MenuTrigger
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2 text-ui text-body-foreground hover:bg-hover hover:text-body-foreground"
              aria-label={setting.label}
            >
              {settings[setting.id] === "Auto" && (
                <HomeSparkIcon className="size-3.5" />
              )}
              {settings[setting.id]}
              <ChevronDown className="size-3 stroke-[2.6] text-subtle-foreground" />
            </MenuTrigger>
            <MenuContent
              aria-label={setting.label}
              align="end"
              sideOffset={4}
              className="w-[220px] rounded-[12px] p-1"
            >
              <MenuRadioGroup
                value={settings[setting.id]}
                onValueChange={(value) =>
                  setSettings((current) => ({
                    ...current,
                    [setting.id]: value,
                  }))
                }
              >
                {setting.options.map((option) => (
                  <MenuRadioItem
                    key={option}
                    value={option}
                    className="data-checked:not-data-highlighted:bg-transparent!"
                    indicator={
                      // .mi svg в архиве красит знак в #66645E и ставит flex-basis 16px поверх индиго обёртки.
                      <ProfileCheckIcon className="flex-[0_0_16px] text-muted-foreground" />
                    }
                    indicatorClassName="text-muted-foreground"
                  >
                    {option}
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        </div>
      ))}
      {(
        [
          ["notifyWait", "Уведомлять, когда агент ждёт"],
          ["notifyDone", "Уведомлять о конце запуска"],
        ] as const
      ).map(([id, label]) => (
        <div key={id} className="flex min-h-9 items-center gap-2">
          <span className="min-w-0 flex-1 text-body">{label}</span>
          <Switch
            checked={switches[id]}
            onCheckedChange={(checked) =>
              setSwitches((current) => ({ ...current, [id]: checked }))
            }
            aria-label={label}
            className="h-[18px] w-[30px] bg-input"
            thumbClassName="size-3.5 shadow-[0_1px_2px_rgb(31_30_29/0.2)]"
          />
        </div>
      ))}
    </aside>
  );
}
