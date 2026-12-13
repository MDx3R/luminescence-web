"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { Kbd } from "@/shared/ui/kbd";
import { Tile } from "@/shared/ui/tile";

export interface ParticipantItem {
  id?: string;
  /** Плитка участника (DS-контракт: `<Tile size="md" tone="..." />`). */
  tile?: ReactNode;
  name: string;
  /** Подпись оркестратора (роль и модель). */
  meta?: string;
  /** Подпись приглашённого участника («позвал …»). */
  via?: string;
  /** Устаревшее поле подписи для совместимости со старыми экранами до Wave 4D. */
  subtitle?: string;
  /** Устаревшее поле буквы для совместимости со старыми экранами до Wave 4D. */
  letter?: string;
  /** Устаревший цвет текста плитки до Wave 4D. */
  color?: string;
  /** Устаревший фон плитки до Wave 4D. */
  tint?: string;
  /** Подсказка кнопки смены оркестратора. */
  changeTip?: string;
  onChange?: () => void;
  /** Подсказка кнопки удаления участника. */
  removeTip?: string;
  onRemove?: () => void;
}

export interface ParticipantsProps {
  ariaLabel?: string;
  orchestrator?: ParticipantItem;
  members?: readonly ParticipantItem[];
  emptyMembersText?: string;
  inviteLabel?: string;
  inviteKbd?: string;
  /** Устаревший колбэк смены оркестратора до Wave 4D. */
  onSwitchOrchestrator?: () => void;
  /** Устаревший колбэк удаления участника по id до Wave 4D. */
  onRemoveMember?: (id: string) => void;
  onInvite?: () => void;
  className?: string;
}

function renderTile(item: ParticipantItem): ReactNode {
  if (item.tile) return item.tile;
  return (
    <Tile size="md" color={item.color} tint={item.tint}>
      {item.letter ?? item.name.slice(0, 1)}
    </Tile>
  );
}

/** Поповер оркестратора и приглашённых участников чата. */
export function Participants({
  ariaLabel = "В этом чате",
  orchestrator,
  members = [],
  emptyMembersText,
  inviteLabel = "Позвать агента",
  inviteKbd = "@",
  onSwitchOrchestrator,
  onRemoveMember,
  onInvite,
  className,
}: ParticipantsProps) {
  const showMembers = members.length > 0 || Boolean(emptyMembersText);
  const handleOrchestratorChange =
    orchestrator?.onChange ?? onSwitchOrchestrator;
  const orchestratorSub = orchestrator?.meta ?? orchestrator?.subtitle;

  return (
    <div
      role="dialog"
      aria-label={ariaLabel}
      className={cn(
        "box-border flex w-[var(--panel-w)] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="flex flex-col gap-[var(--space-0-5)] p-[var(--space-1-5)]">
        {orchestrator ? (
          <>
            <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
              Оркестратор
            </div>
            <div className="box-border flex min-h-[var(--row-h)] w-full items-center gap-[var(--space-2-5)] rounded-sm px-[var(--space-2)] py-[var(--space-1-5)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
              {renderTile(orchestrator)}
              {orchestratorSub ? (
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">
                    {orchestrator.name}
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {orchestratorSub}
                  </span>
                </span>
              ) : (
                <span className="min-w-0 flex-1 truncate font-medium text-ink">
                  {orchestrator.name}
                </span>
              )}
              {handleOrchestratorChange ? (
                <button
                  type="button"
                  aria-label={orchestrator.changeTip ?? "Сменить оркестратора"}
                  onClick={handleOrchestratorChange}
                  className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
                >
                  <Icon name="arrow-down-up" size="sm" />
                </button>
              ) : null}
            </div>
          </>
        ) : null}

        {showMembers ? (
          <>
            <hr className="-mx-[var(--space-1-5)] my-[var(--space-1)] h-px w-auto shrink-0 self-stretch border-0 bg-line" />
            <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
              Участники
            </div>
            {members.length > 0 ? (
              members.map((member) => {
                const sub = member.via ?? member.subtitle;
                const memberId = member.id ?? member.name;
                const handleRemove =
                  member.onRemove ??
                  (onRemoveMember ? () => onRemoveMember(memberId) : undefined);

                return (
                  <div
                    key={memberId}
                    className="box-border flex min-h-[var(--row-h)] w-full items-center gap-[var(--space-2-5)] rounded-sm px-[var(--space-2)] py-[var(--space-1-5)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle"
                  >
                    {renderTile(member)}
                    {sub ? (
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="min-w-0 flex-1 truncate font-medium text-ink">
                          {member.name}
                        </span>
                        <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                          {sub}
                        </span>
                      </span>
                    ) : (
                      <span className="min-w-0 flex-1 truncate font-medium text-ink">
                        {member.name}
                      </span>
                    )}
                    {handleRemove ? (
                      <button
                        type="button"
                        aria-label={member.removeTip ?? "Убрать участника"}
                        onClick={handleRemove}
                        className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
                      >
                        <Icon name="close" size="sm" />
                      </button>
                    ) : null}
                  </div>
                );
              })
            ) : (
              <div className="px-[var(--space-2)] py-[var(--space-2-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
                {emptyMembersText}
              </div>
            )}
          </>
        ) : null}
      </div>

      <div className="flex flex-none flex-col items-stretch gap-[var(--space-0-5)] border-t border-line p-[var(--space-1-5)]">
        <button
          type="button"
          onClick={onInvite}
          className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle hover:bg-hover"
        >
          <Icon name="plus" size="md" className="shrink-0" />
          <span className="min-w-0 flex-1 truncate text-ink">
            {inviteLabel}
          </span>
          <Kbd>{inviteKbd}</Kbd>
        </button>
      </div>
    </div>
  );
}
