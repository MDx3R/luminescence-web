import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type SidebarPanelProps = {
  /** Ряд иконок действий раздела; стоит на уровне полосы этапов редактора. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Тело раздела сайдбара: закреплённый ряд действий и прокручиваемый список. */
function SidebarPanel({ actions, className, children }: SidebarPanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {actions ? (
        <div className="flex h-[var(--zone-h)] shrink-0 items-center justify-center gap-[var(--space-1)]">
          {actions}
        </div>
      ) : null}
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-[var(--space-3)] overflow-y-auto px-[var(--space-2)] pb-[var(--space-4)]",
          !actions && "pt-[var(--space-3)]",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

function SidebarGroupLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-[var(--space-2-5)] pb-[var(--space-1)] font-mono text-ui-meta text-subtle">
      {children}
    </div>
  );
}

function SidebarEmpty({
  children = "Ничего не найдено",
}: {
  children?: ReactNode;
}) {
  return (
    <div className="px-[var(--space-2-5)] py-[var(--space-1-5)] text-ui-row text-subtle">
      {children}
    </div>
  );
}

/** Строка списка сайдбара: общий вид для ссылок и кнопок. */
const sidebarRowClassName =
  "flex w-full min-w-0 cursor-pointer items-center rounded-md text-left text-ui leading-[var(--leading-tight)] text-ink hover:bg-hover aria-[current=page]:bg-hover";

export {
  SidebarEmpty,
  SidebarGroupLabel,
  SidebarPanel,
  sidebarRowClassName,
  type SidebarPanelProps,
};
