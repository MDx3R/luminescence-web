"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Kbd } from "@/components/ui/kbd";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type ParticipantItem = {
  id: string;
  letter: string;
  name: string;
  subtitle?: string;
  color: string;
  tint: string;
};

type ParticipantsProps = {
  orchestrator: ParticipantItem;
  members?: ParticipantItem[];
  onSwitchOrchestrator?: () => void;
  onRemoveMember?: (id: string) => void;
  onInvite?: () => void;
  className?: string;
};

/** Поповер оркестратора и приглашённых участников чата. */
export function Participants({
  orchestrator,
  members = [],
  onSwitchOrchestrator,
  onRemoveMember,
  onInvite,
  className,
}: ParticipantsProps) {
  return (
    <div
      role="dialog"
      aria-label="В этом чате"
      className={cn(
        "w-[min(100%,var(--sidebar-w))] rounded-lg border border-line-strong bg-surface p-[var(--space-1-5)] shadow-pop",
        className
      )}
    >
      <div className="px-[var(--space-2)] pt-[var(--space-1-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-subtle">
        Оркестратор
      </div>
      <div className="flex items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] py-[var(--space-1-5)]">
        <Tile
          size={24}
          color={orchestrator.color}
          tint={orchestrator.tint}
          className="leading-[1.5] tracking-[-0.01em]"
        >
          {orchestrator.letter}
        </Tile>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-ui-row font-medium text-ink">
            {orchestrator.name}
          </span>
          {orchestrator.subtitle ? (
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              {orchestrator.subtitle}
            </span>
          ) : null}
        </span>
        <IconButton
          label="Сменить оркестратора"
          onClick={onSwitchOrchestrator}
          className="size-[var(--seg-h)] shrink-0 text-muted [&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="arrow-down-up" size="md" />
        </IconButton>
      </div>

      {members.length > 0 ? (
        <>
          <div className="mx-[var(--space-0-5)] my-[var(--space-1)] h-px bg-line" />
          <div className="px-[var(--space-2)] pt-[var(--space-1-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-subtle">
            Участники
          </div>
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] py-[var(--space-1-5)]"
            >
              <Tile
                size={24}
                color={member.color}
                tint={member.tint}
                className="leading-[1.5] tracking-[-0.01em]"
              >
                {member.letter}
              </Tile>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-ui-row font-medium text-ink">
                  {member.name}
                </span>
                {member.subtitle ? (
                  <span className="truncate text-[12px] leading-[1.35] text-subtle">
                    {member.subtitle}
                  </span>
                ) : null}
              </span>
              <IconButton
                label={`Убрать ${member.name === "Методолог" ? "Методолога" : member.name === "Нормоконтролёр" ? "Нормоконтролёра" : member.name} из чата`}
                onClick={() => onRemoveMember?.(member.id)}
                className="size-[var(--seg-h)] shrink-0 text-muted [&_svg]:size-[var(--icon-md)]"
              >
                <Icon name="close" size="md" />
              </IconButton>
            </div>
          ))}
        </>
      ) : null}

      <div className="mx-[var(--space-0-5)] my-[var(--space-1)] h-px bg-line" />
      <button
        type="button"
        onClick={onInvite}
        className="flex w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent p-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
      >
        <Icon name="plus" size="md" className="text-muted" />
        <span>Позвать агента</span>
        <Kbd className="ml-auto justify-center">
          <span className="block -translate-y-[0.5px]">@</span>
        </Kbd>
      </button>
    </div>
  );
}
