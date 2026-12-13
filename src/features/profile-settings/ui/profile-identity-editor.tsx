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
  type GlyphId,
} from "@/entities/account";
import { IconPicker, type AgentAvatarHue } from "@/entities/agent";
import { useProfileMutations } from "@/features/profile-settings/api/mutations";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { Button } from "@/shared/ui/button";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { TextInput } from "@/shared/ui/text-input";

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
 * Редактор личности профиля: inline-редактирование имени, `AvatarFace` и
 * поповер `IconPicker` (буква, знак, эмодзи или фото `sample-user.svg`).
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

  function handleSaveName() {
    saveName(nameDraft);
    cancelEditingName();
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-[var(--space-3)]">
        <PopoverPrimitive.Root
          open={avatarPickerOpen}
          onOpenChange={setAvatarPickerOpen}
        >
          <PopoverPrimitive.Trigger
            aria-label="Изменить аватар профиля"
            className="cursor-pointer rounded-pill border-0 bg-transparent p-0"
          >
            <AvatarFace
              avatar={account.avatar}
              name={account.name}
              size="profile"
            />
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner sideOffset={8} className="z-50">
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

        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
          {editingName ? (
            <div className="flex items-center gap-[var(--space-1-5)]">
              <TextInput
                aria-label="Имя пользователя"
                value={nameDraft}
                onChange={(event) => setNameDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSaveName();
                  } else if (event.key === "Escape") {
                    cancelEditingName();
                  }
                }}
              />
              <Button variant="primary" size="sm" onClick={handleSaveName}>
                Сохранить
              </Button>
              <Button variant="ghost" size="sm" onClick={cancelEditingName}>
                Отмена
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-[var(--space-1-5)]">
              <strong className="truncate text-[length:var(--text-base)] font-semibold text-ink">
                {account.name}
              </strong>
              <IconButton
                size="sm"
                label="Изменить имя"
                tooltip="Изменить имя"
                onClick={() => startEditingName(account.name)}
              >
                <Icon name="pencil" size="sm" />
              </IconButton>
            </div>
          )}

          <span className="truncate text-[length:var(--text-xs)] text-subtle">
            {`${account.email} · ${account.memberSince}`}
          </span>
        </div>
      </div>
    </div>
  );
}
