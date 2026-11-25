"use client";

import { useId, type ReactNode, type SVGProps } from "react";

import { cn } from "@/lib/utils";

type IconProps = SVGProps<SVGSVGElement>;

/**
 * Знак строки и кнопки. Толщина приходит переменной токена:
 * у 16px это --stroke-16, у 12px — --stroke-12.
 */
function StrokeIcon({
  strokeWidth = "var(--stroke-16)",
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

/** Чат: путь assets/Icons/chat.svg, он же на артборде. */
export function HomeChatIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
    </StrokeIcon>
  );
}

/**
 * Запуск: два пузыря, как на артборде Главной.
 * assets/Icons/chat-graph.svg рисует другую пару пузырей.
 */
export function HomeRunIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M14 9.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6.5a.5.5 0 0 0 .8.4L6.5 11H8" />
      <path d="M10 12a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v6.5a.5.5 0 0 1-.8.4L17.5 17H12a2 2 0 0 1-2-2z" />
    </StrokeIcon>
  );
}

/**
 * Документ без строк. assets/Icons/document.svg — другой контур листа,
 * артборд держит этот.
 */
export function HomeDocumentIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19" />
    </StrokeIcon>
  );
}

export function HomeSendIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 19V5" />
      <path d="m5.5 11.5 6.5-6.5 6.5 6.5" />
    </StrokeIcon>
  );
}

export function HomeCloseIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth="var(--stroke-12)" {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </StrokeIcon>
  );
}

export function HomeChevronIcon(props: IconProps) {
  return (
    <StrokeIcon strokeWidth="var(--stroke-12)" {...props}>
      <path d="m6 9 6 6 6-6" />
    </StrokeIcon>
  );
}

/** Скрепка артборда. assets/Icons/paperclip.svg — другой контур. */
export function HomePaperclipIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" />
    </StrokeIcon>
  );
}

export function HomeCheckIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </StrokeIcon>
  );
}

/** Ошибка: круг с «!», цвет задаёт класс. */
export function HomeErrorIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </StrokeIcon>
  );
}

/** Спиннер «работает»: дуга акцента, как на строке запуска. */
export function HomeWorkSpinner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn(
        "size-[var(--icon-md)] animate-spin-fast text-accent",
        className
      )}
    >
      <path
        d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"
        stroke="currentColor"
        strokeWidth="var(--stroke-16)"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Клякса быстрых действий. Рисунок — assets/Icons/quick-actions.svg.
 * #8F8FEA в токене нет: цвет зашит в файл знака.
 */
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
