import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SidebarPanelProps = {
  /** Ряд иконок действий раздела; стоит на уровне полосы этапов редактора. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Тело раздела сайдбара: закреплённый ряд действий и прокручиваемый список. */
export function SidebarPanel({
  actions,
  className,
  children,
}: SidebarPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {actions && (
        <div className="flex h-[41px] shrink-0 items-center justify-center gap-1">
          {actions}
        </div>
      )}
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-2 pb-4",
          !actions && "pt-3",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function SidebarGroupLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-caption text-subtle-foreground px-2.5 pb-1 font-mono">
      {children}
    </div>
  );
}

export function SidebarEmpty({
  children = "Ничего не найдено",
}: {
  children?: ReactNode;
}) {
  return (
    <div className="text-label text-subtle-foreground px-2.5 py-1.5">
      {children}
    </div>
  );
}

/** Строка списка сайдбара: общий вид для ссылок и кнопок. */
export const sidebarRowClassName =
  "flex w-full min-w-0 cursor-pointer items-center rounded-md text-left text-ui leading-tight text-foreground hover:bg-hover aria-[current=page]:bg-hover";
