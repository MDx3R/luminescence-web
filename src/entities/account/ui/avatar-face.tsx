import { cva, type VariantProps } from "class-variance-authority";

import {
  AVATAR_GLYPH_ICON,
  avatarHue,
  avatarLetters,
  avatarPhotoSrc,
  type ProfileAvatar,
} from "@/entities/account/model/avatar";
import { cn } from "@/shared/lib/utils";
import { Icon, type IconSize } from "@/shared/ui/icon";

const avatarFaceVariants = cva(
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-pill leading-[var(--leading-none)] font-semibold tracking-[-0.01em]",
  {
    variants: {
      size: {
        toolbar: "size-[var(--tile-24)] text-[length:var(--text-xs)]",
        menu: "size-[var(--control-md)] text-[length:var(--text-base)]",
        profile:
          "size-[var(--avatar-lg)] text-[length:var(--text-2xl)] leading-[var(--leading-tight)]",
      },
    },
    defaultVariants: { size: "toolbar" },
  }
);

const EMOJI_CLASS: Record<AvatarFaceSize, string> = {
  toolbar: "text-[length:var(--text-sm)] leading-[var(--leading-none)]",
  menu: "text-[length:var(--text-lg)] leading-[var(--leading-none)]",
  profile: "text-[length:var(--text-2xl)] leading-[var(--leading-none)]",
};

const GLYPH_SIZE: Record<AvatarFaceSize, IconSize> = {
  toolbar: "sm",
  menu: "lg",
  profile: "xl",
};

export type AvatarFaceSize = NonNullable<
  VariantProps<typeof avatarFaceVariants>["size"]
>;

export type AvatarFaceProps = {
  avatar: ProfileAvatar;
  name: string;
  size: AvatarFaceSize;
  className?: string;
};

/** Тот же аватар в тулбаре, в меню и на странице профиля. */
export function AvatarFace({ avatar, name, size, className }: AvatarFaceProps) {
  const hue = avatarHue(avatar);
  const photoSrc = avatar.kind === "photo" ? avatarPhotoSrc(avatar) : null;
  const glyphName =
    avatar.kind === "glyph" ? AVATAR_GLYPH_ICON[avatar.glyph] : null;

  return (
    <span
      aria-hidden="true"
      className={cn(avatarFaceVariants({ size }), className)}
      style={
        photoSrc ? undefined : { backgroundColor: hue.tint, color: hue.color }
      }
    >
      {avatar.kind === "letter" ? avatarLetters(avatar, name) : null}
      {glyphName ? <Icon name={glyphName} size={GLYPH_SIZE[size]} /> : null}
      {avatar.kind === "emoji" ? (
        <span className={EMOJI_CLASS[size]}>{avatar.emoji}</span>
      ) : null}
      {photoSrc ? (
        // eslint-disable-next-line @next/next/no-img-element -- Локальный SVG-портрет аватара (sample-user.svg) или data URL не требует серверной оптимизации next/image.
        <img
          src={photoSrc}
          alt=""
          className="block size-full rounded-[inherit] object-cover"
        />
      ) : null}
    </span>
  );
}
