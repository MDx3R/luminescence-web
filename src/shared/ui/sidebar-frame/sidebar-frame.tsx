"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type SidebarFrameProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

/** Контейнер боковой панели. */
function SidebarFrame({ title, children, className }: SidebarFrameProps) {
  return (
    <aside
      aria-label={title}
      className={cn("flex h-full min-w-0 flex-col bg-bg", className)}
    >
      {children}
    </aside>
  );
}

export { SidebarFrame, type SidebarFrameProps };
