"use client";

import { useId } from "react";

import {
  AVATAR_GLYPHS,
  avatarHue,
  avatarLetters,
  type ProfileAvatar,
} from "@/features/profile/avatar";
import { cn } from "@/lib/utils";

const SIZES = {
  toolbar: {
    face: "size-6 text-caption",
    // Кнопка аккаунта задаёт всем svg 18px. Знак макета остаётся 14px.
    mark: "size-3.5!",
    emoji: "text-sm",
  },
  menu: { face: "size-8 text-body", mark: "size-[18px]", emoji: "text-lg" },
  profile: {
    face: "size-20 text-[32px]",
    mark: "size-9",
    emoji: "text-[40px]",
  },
} as const;

/** Тот же аватар в тулбаре, в меню и на странице профиля. */
export function AvatarFace({
  avatar,
  name,
  size,
  className,
}: {
  avatar: ProfileAvatar;
  name: string;
  size: keyof typeof SIZES;
  className?: string;
}) {
  const hue = avatarHue(avatar);
  const box = SIZES[size];

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold tracking-[-0.01em]",
        box.face,
        className
      )}
      style={
        avatar.kind === "photo" && avatar.photo
          ? undefined
          : { backgroundColor: hue.tint, color: hue.color }
      }
    >
      {avatar.kind === "letter" && avatarLetters(avatar, name)}
      {avatar.kind === "glyph" && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={
            size === "profile" ? 1.5 : size === "toolbar" ? 2.25 : 1.75
          }
          strokeLinecap="round"
          strokeLinejoin="round"
          className={box.mark}
        >
          <path d={AVATAR_GLYPHS[avatar.glyph][1]} />
        </svg>
      )}
      {avatar.kind === "emoji" && (
        <span className={cn("leading-none", box.emoji)}>{avatar.emoji}</span>
      )}
      {avatar.kind === "photo" && avatar.photo && <Portrait />}
    </span>
  );
}

function Portrait() {
  const id = useId().replaceAll(":", "");
  return (
    <svg viewBox="0 0 80 80" className="size-full!">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9D6E3" />
          <stop offset="1" stopColor="#8FA4B8" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill={`url(#${id})`} />
      <circle cx="40" cy="32" r="14" fill="#F2D6C2" />
      <path d="M14 80c2-16 13-24 26-24s24 8 26 24z" fill="#3D4F63" />
      <path
        d="M26 30c0-10 6-16 14-16s14 6 14 15c-4-5-9-7-14-7s-10 3-14 8z"
        fill="#5A4636"
      />
    </svg>
  );
}
