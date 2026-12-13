"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";

import {
  AVATAR_EMOJIS,
  AVATAR_GLYPHS,
  AVATAR_GLYPH_ICON,
  AVATAR_HUES,
  AVATAR_MODES,
  AvatarFace,
  SAMPLE_USER_AVATAR_URL,
  accountQueries,
  avatarHue,
  avatarPhotoSrc,
  avatarWithPhoto,
  avatarWithoutPhoto,
  isPaidPlan,
  planById,
  type GlyphId,
} from "@/entities/account";
import { IconPicker, type AgentAvatarHue } from "@/entities/agent";
import { useProfileMutations } from "@/features/profile-settings/api/mutations";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Chip } from "@/shared/ui/chip";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";

function isGlyphId(value: string): value is GlyphId {
  return Object.hasOwn(AVATAR_GLYPHS, value);
}

const GLYPH_OPTIONS: readonly { name: IconName; label: string; id: GlyphId }[] =
  Object.entries(AVATAR_GLYPHS).flatMap(([id, label]) =>
    isGlyphId(id) ? [{ id, name: AVATAR_GLYPH_ICON[id], label }] : []
  );

const GLYPH_ID_BY_ICON: Readonly<Partial<Record<IconName, GlyphId>>> =
  Object.fromEntries(GLYPH_OPTIONS.map((item) => [item.name, item.id]));

const PROFILE_HUES: readonly AgentAvatarHue[] = AVATAR_HUES.map(
  (hue) => hue.tone
);

export interface ProfileIdentityEditorProps {
  className?: string;
}

/**
 * Верхняя часть левой колонки профиля (`Profile.dc.html`):
 * вертикальный стек — круглый аватар `avatar-lg` с кнопкой камеры и поповером `IconPicker`,
 * ниже имя `<h1>` с inline-редактированием, почта и строка тарифа с датой регистрации.
 */
export function ProfileIdentityEditor({
  className,
}: ProfileIdentityEditorProps) {
  const { data: account } = useQuery(accountQueries.profile());

  const avatarPickerOpen = useProfileSettingsStore(
    (state) => state.avatarPickerOpen
  );
  const setAvatarPickerOpen = useProfileSettingsStore(
    (state) => state.setAvatarPickerOpen
  );
  const editingName = useProfileSettingsStore((state) => state.editingName);
  const nameDraft = useProfileSettingsStore((state) => state.nameDraft);
  const startEditingName = useProfileSettingsStore(
    (state) => state.startEditingName
  );
  const setNameDraft = useProfileSettingsStore((state) => state.setNameDraft);
  const cancelEditingName = useProfileSettingsStore(
    (state) => state.cancelEditingName
  );

  const { saveName, updateAvatar } = useProfileMutations();

  if (!account) {
    return null;
  }

  const currentHue = avatarHue(account.avatar);
  const photoSrc = avatarPhotoSrc(account.avatar);
  const currentPlan = planById(account.plan);

  function handleSaveName() {
    if (!nameDraft.trim()) return;
    saveName(nameDraft);
    cancelEditingName();
  }

  return (
    <div className={cn("flex flex-col gap-[var(--space-4)]", className)}>
      <div className="relative size-[var(--avatar-lg)]">
        <PopoverPrimitive.Root
          open={avatarPickerOpen}
          onOpenChange={setAvatarPickerOpen}
        >
          <PopoverPrimitive.Trigger
            aria-label="Сменить аватар"
            className="inline-flex size-[var(--avatar-lg)] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-pill border-0 bg-transparent p-0"
          >
            <AvatarFace
              avatar={account.avatar}
              name={account.name}
              size="profile"
            />
          </PopoverPrimitive.Trigger>

          <button
            type="button"
            aria-label="Сменить аватар"
            onClick={() => setAvatarPickerOpen(!avatarPickerOpen)}
            className="absolute -right-[var(--space-0-5)] -bottom-[var(--space-0-5)] inline-flex size-[var(--seg-h)] cursor-pointer items-center justify-center rounded-pill border border-line-strong bg-surface p-0 text-muted hover:bg-hover hover:text-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="var(--stroke-16)"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.3-2h6l1.3 2h1.2A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
              <circle cx="12" cy="12.5" r="3.2" />
            </svg>
          </button>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner
              side="bottom"
              align="start"
              sideOffset={8}
              className="z-50"
            >
              <PopoverPrimitive.Popup className="outline-none">
                <IconPicker
                  ariaLabel="Настройка аватара"
                  mode={account.avatar.kind}
                  modes={AVATAR_MODES.map((mode) => ({
                    value: mode.kind,
                    label: mode.label,
                  }))}
                  onModeChange={(kind) => {
                    if (kind === "photo") {
                      updateAvatar(
                        avatarWithPhoto(
                          account.avatar,
                          photoSrc ?? SAMPLE_USER_AVATAR_URL
                        )
                      );
                    } else {
                      updateAvatar({ kind });
                    }
                  }}
                  letter={account.avatar.letter}
                  onLetterChange={(value) =>
                    updateAvatar({
                      kind: "letter",
                      letter: value.slice(0, 2),
                    })
                  }
                  glyphs={GLYPH_OPTIONS.map((item) => ({
                    name: item.name,
                    label: item.label,
                  }))}
                  selectedGlyph={
                    account.avatar.glyphPicked
                      ? AVATAR_GLYPH_ICON[account.avatar.glyph]
                      : undefined
                  }
                  onGlyphSelect={(iconName) => {
                    const glyphId = GLYPH_ID_BY_ICON[iconName];
                    if (!glyphId) return;
                    updateAvatar({
                      kind: "glyph",
                      glyph: glyphId,
                      glyphPicked: true,
                    });
                  }}
                  emojis={AVATAR_EMOJIS}
                  selectedEmoji={
                    account.avatar.emojiPicked
                      ? account.avatar.emoji
                      : undefined
                  }
                  onEmojiSelect={(emoji) =>
                    updateAvatar({
                      kind: "emoji",
                      emoji,
                      emojiPicked: true,
                    })
                  }
                  photoSrc={photoSrc ?? undefined}
                  onPhotoUpload={() =>
                    updateAvatar(
                      avatarWithPhoto(account.avatar, SAMPLE_USER_AVATAR_URL)
                    )
                  }
                  onPhotoRemove={() =>
                    updateAvatar(avatarWithoutPhoto(account.avatar))
                  }
                  hues={PROFILE_HUES}
                  selectedHue={currentHue.tone}
                  onHueSelect={(tone) => {
                    const index = AVATAR_HUES.findIndex(
                      (item) => item.tone === tone
                    );
                    if (index >= 0) {
                      updateAvatar({ hue: index });
                    }
                  }}
                />
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      </div>

      <div className="flex flex-col gap-[var(--space-2-5)]">
        <div className="flex flex-col gap-[var(--space-0-5)]">
          <div className="flex h-[var(--row-h)] items-center gap-[var(--space-1)]">
            {editingName ? (
              <>
                <input
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSaveName();
                    } else if (event.key === "Escape") {
                      event.stopPropagation();
                      cancelEditingName();
                    }
                  }}
                  autoFocus
                  aria-label="Имя"
                  className="m-0 [field-sizing:content] h-[var(--row-h)] max-w-[calc(var(--profile-side-w)-var(--space-10))] min-w-[var(--space-10)] shrink grow-0 border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.01em] text-ink caret-accent outline-none"
                />
                <IconButton
                  size="sm"
                  label="Сохранить"
                  tooltip="Сохранить · Enter"
                  tooltipSide="top"
                  disabled={!nameDraft.trim()}
                  onClick={handleSaveName}
                >
                  <Icon name="check" size="md" className="text-accent-ink" />
                </IconButton>
              </>
            ) : (
              <>
                <h1 className="m-0 text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.01em] text-ink">
                  {account.name}
                </h1>
                <IconButton
                  size="sm"
                  label="Изменить имя"
                  tooltip="Изменить имя"
                  tooltipSide="top"
                  onClick={() => startEditingName(account.name)}
                >
                  <Icon name="pencil" size="sm" />
                </IconButton>
              </>
            )}
          </div>

          <div className="text-subtle">{account.email}</div>
        </div>

        <div className="flex items-center gap-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
          <Chip variant="plan" paid={isPaidPlan(account.plan)}>
            {currentPlan.name}
          </Chip>
          <span>{account.memberSince}</span>
        </div>
      </div>
    </div>
  );
}
