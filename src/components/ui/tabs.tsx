"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { iconButtonVariants } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva("flex", {
  variants: {
    variant: {
      /** Текстовые вкладки с подчёркиванием, как в инспекторе агента. */
      underline: "flex-wrap border-b border-border px-2.5",
      /** Ряд вкладок-иконок в шапке панели. */
      icons: "flex-nowrap gap-0.5",
      /** Разделы экрана в шапке: выбранный подсвечен фоном. */
      pills: "flex-nowrap gap-0.5",
    },
  },
  defaultVariants: { variant: "underline" },
});

function TabsList({
  className,
  variant,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

const tabsTabVariants = cva(
  "cursor-pointer whitespace-nowrap text-muted-foreground aria-selected:text-foreground",
  {
    variants: {
      variant: {
        underline:
          "-mb-px border-b-[1.5px] border-transparent px-[5px] py-2 text-label aria-selected:border-foreground",
        pills:
          "rounded-md px-2.5 py-[5px] text-body hover:bg-hover aria-selected:bg-hover",
      },
    },
    defaultVariants: { variant: "underline" },
  }
);

function TabsTab({
  className,
  variant,
  ...props
}: TabsPrimitive.Tab.Props & VariantProps<typeof tabsTabVariants>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(tabsTabVariants({ variant }), className)}
      {...props}
    />
  );
}

/** Вкладка-иконка в шапке панели: подпись видна в подсказке. */
function TabsIconTab({
  value,
  label,
  children,
}: {
  value: TabsPrimitive.Tab.Props["value"];
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<TabsPrimitive.Tab value={value} />}
        aria-label={label}
        className={cn(
          iconButtonVariants(),
          "aria-selected:bg-active aria-selected:text-foreground"
        )}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      className={cn("outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsIconTab, TabsList, TabsPanel, TabsTab };
