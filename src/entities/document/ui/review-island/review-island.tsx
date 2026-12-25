"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Island,
  IslandChip,
  IslandCounter,
  IslandDivider,
} from "@/shared/ui/island";

export type ReviewIslandMode =
  "reviewing" | "file-checked" | "above-edit" | "suggested-edit";

export interface ReviewIslandAgent {
  tile?: ReactNode;
  name: string;
  showChevron?: boolean;
  onClick?: () => void;
}

export interface ReviewIslandProps {
  mode?: ReviewIslandMode;
  ariaLabel?: string;
  agent?: ReviewIslandAgent;
  count?: string;
  onPrev?: () => void;
  onNext?: () => void;
  cleanView?: boolean;
  onToggleCleanView?: () => void;
  onRejectAll?: () => void;
  onAcceptAll?: () => void;
  rejectAllLabel?: string;
  acceptAllLabel?: string;
  doneLabel?: string;
  nextFileLabel?: string;
  onNextFile?: () => void;
  onRetry?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  className?: string;
}

/** Островок ревью правок агента: разбор по файлу, файл проверен, над правкой и предложенная правка. */
export function ReviewIsland({
  mode = "reviewing",
  ariaLabel,
  agent,
  count = "1 из 1",
  onPrev,
  onNext,
  cleanView = false,
  onToggleCleanView,
  onRejectAll,
  onAcceptAll,
  rejectAllLabel = "Отклонить в файле",
  acceptAllLabel = "Принять в файле",
  doneLabel = "Файл проверен",
  nextFileLabel = "Следующий файл",
  onNextFile,
  onRetry,
  onAccept,
  onReject,
  className,
}: ReviewIslandProps) {
  if (mode === "above-edit") {
    return (
      <Island
        aria-label={ariaLabel ?? "Действия с правкой"}
        className={className}
      >
        <IconButton
          size="sm"
          label="Принять"
          tooltip={false}
          onClick={onAccept}
          className="rounded-pill text-success"
        >
          <Icon name="check" size="md" />
        </IconButton>
        <IconButton
          size="sm"
          label="Отклонить"
          tooltip={false}
          onClick={onReject}
          className="rounded-pill text-diff-del"
        >
          <Icon name="close" size="md" />
        </IconButton>
      </Island>
    );
  }

  if (mode === "suggested-edit") {
    return (
      <Island
        aria-label={ariaLabel ?? "Предложенная правка"}
        className={className}
      >
        {agent ? (
          <>
            <IslandChip
              tile={Boolean(agent.tile)}
              strong
              onClick={agent.onClick}
            >
              {agent.tile}
              {agent.name}
            </IslandChip>
            <IslandDivider />
          </>
        ) : null}
        {onRetry ? (
          <IconButton
            size="sm"
            label="Повторить"
            tooltip={false}
            onClick={onRetry}
            className="rounded-pill"
          >
            <Icon name="refresh-cw" size="md" />
          </IconButton>
        ) : null}
        <IconButton
          size="sm"
          label="Принять"
          tooltip={false}
          onClick={onAccept}
          className="rounded-pill text-success"
        >
          <Icon name="check" size="md" />
        </IconButton>
        <IconButton
          size="sm"
          label="Отклонить"
          tooltip={false}
          onClick={onReject}
          className="rounded-pill text-diff-del"
        >
          <Icon name="close" size="md" />
        </IconButton>
      </Island>
    );
  }

  if (mode === "file-checked") {
    return (
      <Island aria-label={ariaLabel ?? "Файл проверен"} className={className}>
        {agent ? (
          <>
            <IslandChip
              tile={Boolean(agent.tile)}
              strong
              onClick={agent.onClick}
            >
              {agent.tile}
              {agent.name}
              {agent.showChevron !== false ? (
                <Icon name="chevron-down" size="sm" />
              ) : null}
            </IslandChip>
            <IslandDivider />
          </>
        ) : null}
        <span className="inline-flex items-center gap-[var(--space-1-5)] px-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-normal)] font-medium text-success">
          <Icon name="check" size="md" />
          {doneLabel}
        </span>
        <IslandDivider />
        <Button variant="primary" size="sm" pill onClick={onNextFile}>
          {nextFileLabel}
          <Icon name="arrow-right" size="sm" />
        </Button>
      </Island>
    );
  }

  return (
    <Island aria-label={ariaLabel ?? "Разбор правок"} className={cn(className)}>
      {agent ? (
        <>
          <IslandChip tile={Boolean(agent.tile)} strong onClick={agent.onClick}>
            {agent.tile}
            {agent.name}
            {agent.showChevron !== false ? (
              <Icon name="chevron-down" size="sm" />
            ) : null}
          </IslandChip>
          <IslandDivider />
        </>
      ) : null}
      <IconButton
        size="sm"
        label="Предыдущая правка"
        tooltip={false}
        onClick={onPrev}
        className="rounded-pill"
      >
        <Icon name="chevron-left" size="md" />
      </IconButton>
      <IslandCounter className="leading-[var(--leading-normal)]">
        {count}
      </IslandCounter>
      <IconButton
        size="sm"
        label="Следующая правка"
        tooltip={false}
        onClick={onNext}
        className="rounded-pill"
      >
        <Icon name="chevron-right" size="md" />
      </IconButton>
      <IconButton
        size="sm"
        active={cleanView}
        aria-pressed={cleanView}
        label={cleanView ? "Показать с пометками" : "Показать без пометок"}
        tooltip={false}
        onClick={onToggleCleanView}
        className="rounded-pill"
      >
        <Icon name={cleanView ? "eye-off" : "eye"} size="md" />
      </IconButton>
      <IslandDivider />
      <Button variant="ghost" size="sm" pill onClick={onRejectAll}>
        {rejectAllLabel}
      </Button>
      <Button variant="primary" size="sm" pill onClick={onAcceptAll}>
        {acceptAllLabel}
      </Button>
    </Island>
  );
}
