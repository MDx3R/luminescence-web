"use client";

import { useQuery } from "@tanstack/react-query";

import {
  CANONICAL_PERMISSIONS,
  type AgentRecord,
  type PermissionMode,
} from "@/entities/agent";
import { knowledgeBasesQueryOptions } from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  hasAnyUpdateSelected,
  useManageAgentsStore,
} from "@/features/manage-agents/model/store";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooterActions,
  DialogFooterNote,
  DialogSurface,
} from "@/shared/ui/dialog";

const PERMISSION_MODE_LABELS: Readonly<Record<PermissionMode, string>> = {
  always: "Всегда",
  ask: "Спрашивать",
  no: "Запретить",
};

export interface AgentUpdateDialogProps {
  agent: AgentRecord | null;
}

/**
 * Диалог выборочного обновления агента от автора из библиотеки (`modal-md-w: 480px`).
 * Применение отмеченных изменений никогда не затрагивает пользовательскую память,
 * привязанные папки и чаты.
 */
export function AgentUpdateDialog({ agent }: AgentUpdateDialogProps) {
  const updateDialog = useManageAgentsStore((state) => state.updateDialog);
  const closeUpdateDialog = useManageAgentsStore(
    (state) => state.closeUpdateDialog
  );
  const toggleUpdateField = useManageAgentsStore(
    (state) => state.toggleUpdateField
  );

  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
  const { applyAgentUpdate } = useAgentMutations();

  const diff = agent?.pendingUpdate;
  const isOpen =
    updateDialog.open &&
    agent !== null &&
    Boolean(diff) &&
    updateDialog.agentId === agent.id;

  if (!agent || !diff) {
    return null;
  }

  const kbNameById = new Map(knowledgeBases.map((kb) => [kb.id, kb.name]));
  const canApply = hasAnyUpdateSelected(updateDialog.selection);

  const changedPermissions = diff.permissions
    ? CANONICAL_PERMISSIONS.filter(
        (perm) =>
          diff.permissions?.before[perm.id] !== diff.permissions?.after[perm.id]
      )
    : [];

  function handleApply() {
    if (!agent || !canApply) return;
    applyAgentUpdate(agent, updateDialog.selection);
    closeUpdateDialog();
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeUpdateDialog();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="update"
          title={`Обновить «${agent.name}»`}
          subtitle={`Новая версия v${diff.version} · ${diff.author}`}
          closable
          onClose={closeUpdateDialog}
          footer={
            <>
              <DialogFooterNote>
                Память, папки и чаты не изменятся
              </DialogFooterNote>
              <DialogFooterActions>
                <Button variant="ghost" size="sm" onClick={closeUpdateDialog}>
                  Позже
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!canApply}
                  onClick={handleApply}
                >
                  Обновить
                </Button>
              </DialogFooterActions>
            </>
          }
        >
          <div className="flex flex-col gap-[var(--space-3)] px-[var(--space-5)] pb-[var(--space-4)]">
            {diff.note ? (
              <p className="m-0 rounded-lg border border-line bg-bg p-[var(--space-3)] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
                {diff.note}
              </p>
            ) : null}

            <div className="flex flex-col gap-[var(--space-2)]">
              {diff.instruction ? (
                <label className="flex cursor-pointer items-start gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
                  <Checkbox
                    checked={updateDialog.selection.instruction}
                    onCheckedChange={() => toggleUpdateField("instruction")}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                    <span className="flex items-center justify-between gap-[var(--space-2)] text-[length:var(--text-sm)] font-medium text-ink">
                      <span>Инструкция</span>
                      <span className="rounded-pill bg-info-tint px-[var(--space-2)] text-[length:var(--text-xs)] text-info">
                        {diff.instruction.badge}
                      </span>
                    </span>
                    <span className="line-clamp-2 text-[length:var(--text-xs)] text-subtle">
                      {diff.instruction.after}
                    </span>
                  </span>
                </label>
              ) : null}

              {diff.permissions && changedPermissions.length > 0 ? (
                <label className="flex cursor-pointer items-start gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
                  <Checkbox
                    checked={updateDialog.selection.permissions}
                    onCheckedChange={() => toggleUpdateField("permissions")}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-1)]">
                    <span className="text-[length:var(--text-sm)] font-medium text-ink">
                      Права
                    </span>
                    <span className="flex flex-col gap-[var(--space-0-5)] text-[length:var(--text-xs)] text-subtle">
                      {changedPermissions.map((perm) => {
                        const before = diff.permissions?.before[perm.id];
                        const after = diff.permissions?.after[perm.id];
                        return (
                          <span key={perm.id}>
                            {`${perm.label}: ${before ? PERMISSION_MODE_LABELS[before] : ""} → ${after ? PERMISSION_MODE_LABELS[after] : ""}`}
                          </span>
                        );
                      })}
                    </span>
                  </span>
                </label>
              ) : null}

              {diff.model ? (
                <label className="flex cursor-pointer items-start gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
                  <Checkbox
                    checked={updateDialog.selection.model}
                    onCheckedChange={() => toggleUpdateField("model")}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                    <span className="text-[length:var(--text-sm)] font-medium text-ink">
                      Модель
                    </span>
                    <span className="text-[length:var(--text-xs)] text-subtle">
                      {`${diff.model.before.auto ? "Auto" : diff.model.before.modelId} → ${diff.model.after.auto ? "Auto" : diff.model.after.modelId}`}
                    </span>
                  </span>
                </label>
              ) : null}

              {diff.kbIds &&
              (diff.kbIds.added.length > 0 || diff.kbIds.removed.length > 0) ? (
                <label className="flex cursor-pointer items-start gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
                  <Checkbox
                    checked={updateDialog.selection.kbIds}
                    onCheckedChange={() => toggleUpdateField("kbIds")}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-1)]">
                    <span className="text-[length:var(--text-sm)] font-medium text-ink">
                      Базы знаний
                    </span>
                    <span className="flex flex-col gap-[var(--space-0-5)] text-[length:var(--text-xs)] text-subtle">
                      {diff.kbIds.added.map((kbId) => (
                        <span key={`add-${kbId}`} className="text-csv">
                          {`+ ${kbNameById.get(kbId) ?? kbId}`}
                        </span>
                      ))}
                      {diff.kbIds.removed.map((kbId) => (
                        <span key={`rem-${kbId}`} className="text-danger">
                          {`− ${kbNameById.get(kbId) ?? kbId}`}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              ) : null}

              {diff.description ? (
                <label className="flex cursor-pointer items-start gap-[var(--space-2-5)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
                  <Checkbox
                    checked={updateDialog.selection.description}
                    onCheckedChange={() => toggleUpdateField("description")}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                    <span className="text-[length:var(--text-sm)] font-medium text-ink">
                      Описание
                    </span>
                    <span className="line-clamp-2 text-[length:var(--text-xs)] text-subtle">
                      {diff.description.after}
                    </span>
                  </span>
                </label>
              ) : null}
            </div>
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
