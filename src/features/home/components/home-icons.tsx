"use client";

import { useId, type ReactNode, type SVGProps } from "react";

import { cn } from "@/lib/utils";

type IconProps = SVGProps<SVGSVGElement>;

/** Линия из design-system/icons: цвет берёт currentColor, толщина — от размера. */
function StrokeIcon({
  strokeWidth = 1.75,
  className,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

/** Чат, 14px в строке списка. */
export function HomeChatIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.25} {...props}>
      <path d="M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
    </StrokeIcon>
  );
}

/** Чат-запуск графа: два пузыря. */
export function HomeRunIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.25} {...props}>
      <path d="M15 10a2.5 2.5 0 0 1-2.5 2.5H7.6l-3 2.2a.4.4 0 0 1-.6-.3V5.5A2.5 2.5 0 0 1 6.5 3h6A2.5 2.5 0 0 1 15 5.5z" />
      <path d="M18 8h.5A2.5 2.5 0 0 1 21 10.5v9.4a.4.4 0 0 1-.6.3l-3-2.2h-5.9A2.5 2.5 0 0 1 9 15.5V15" />
    </StrokeIcon>
  );
}

/** Документ: лист с загнутым углом, без строк. */
export function HomeDocumentIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.25} {...props}>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19" />
    </StrokeIcon>
  );
}

export function HomeSendIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={1.95} {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </StrokeIcon>
  );
}

export function HomeCloseIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.6} {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </StrokeIcon>
  );
}

export function HomeChevronIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.6} {...props}>
      <path d="m6 9 6 6 6-6" />
    </StrokeIcon>
  );
}

/** Ошибка: круг 14px с «!», цвет задаёт класс. */
export function HomeErrorIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth={2.25} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </StrokeIcon>
  );
}

/** Спиннер «работает»: дуга акцента. */
export function HomeWorkSpinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-3.5 animate-spin-fast text-accent", className)}
    >
      <path
        d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Клякса быстрых действий: новость и модель Auto. */
export function HomeSparkIcon({ className }: { className?: string }) {
  const id = useId().replaceAll(":", "");
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#8F8FEA" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5B5BD6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${id})`} />
      <path
        d="M14.2 2.7Q13.9 10.7 20.2 12.9Q13.4 13.7 8.9 20.1Q10.2 12.8 5.4 9.8Q11.0 9.6 14.2 2.7Z"
        fill="#5B5BD6"
        stroke="#5B5BD6"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12.3" cy="11.8" r="3.2" fill="#5B5BD6" />
    </svg>
  );
}
