"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { iconButtonVariants } from "@/shared/ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

type TabsProps = TabsPrimitive.Root.Props;

function Tabs({ className, ...props }: TabsProps) {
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
      /** Текстовые вкладки с подчёркиванием: поля задаёт родительская панель. */
      underline:
        "box-border w-full gap-[var(--space-4)] border-b border-line p-0",
      /** Ряд вкладок-иконок в шапке панели. */
      icons: "flex-nowrap gap-[var(--space-0-5)]",
      /** Разделы экрана в шапке: выбранный подсвечен фоном. */
      pills: "flex-nowrap gap-[var(--space-0-5)]",
    },
  },
  defaultVariants: { variant: "underline" },
});

type TabsListProps = TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants>;

function TabsList({ className, variant, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

const tabsTabVariants = cva(
  "cursor-pointer whitespace-nowrap text-muted outline-offset-[var(--focus-ring)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:not-data-disabled:text-ink focus-visible:rounded-xs focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent aria-selected:text-ink data-disabled:cursor-default data-disabled:text-muted data-disabled:opacity-40",
  {
    variants: {
      variant: {
        underline:
          "relative inline-flex h-[var(--row-h)] items-center border-0 bg-transparent p-0 text-ui-row aria-selected:font-medium aria-selected:before:absolute aria-selected:before:inset-x-0 aria-selected:before:-bottom-px aria-selected:before:h-[var(--focus-ring)] aria-selected:before:rounded-2xs aria-selected:before:bg-accent aria-selected:before:content-['']",
        pills:
          "rounded-md px-[var(--space-2)] py-[var(--space-1)] text-ui-row hover:bg-hover aria-selected:bg-hover",
      },
    },
    defaultVariants: { variant: "underline" },
  }
);

type TabsTabProps = TabsPrimitive.Tab.Props &
  VariantProps<typeof tabsTabVariants>;

function TabsTab({ className, variant, ...props }: TabsTabProps) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(tabsTabVariants({ variant }), className)}
      {...props}
    />
  );
}

type TabsIconTabProps = {
  value: TabsPrimitive.Tab.Props["value"];
  label: string;
  children: ReactNode;
};

/** Вкладка-иконка в шапке панели: подпись видна в подсказке. */
function TabsIconTab({ value, label, children }: TabsIconTabProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<TabsPrimitive.Tab value={value} />}
        aria-label={label}
        className={cn(
          iconButtonVariants(),
          "aria-selected:bg-selected aria-selected:text-ink"
        )}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

type TabsPanelProps = TabsPrimitive.Panel.Props;

function TabsPanel({ className, ...props }: TabsPanelProps) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      className={cn("ds-fade-in outline-none", className)}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsIconTab,
  TabsList,
  TabsPanel,
  TabsTab,
  tabsListVariants,
  tabsTabVariants,
  type TabsIconTabProps,
  type TabsListProps,
  type TabsPanelProps,
  type TabsProps,
  type TabsTabProps,
};
