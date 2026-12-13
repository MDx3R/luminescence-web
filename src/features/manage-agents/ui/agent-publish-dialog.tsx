"use client";

import { useQuery } from "@tanstack/react-query";

import { AgentGlyph, type AgentRecord } from "@/entities/agent";
import { knowledgeBasesQueryOptions } from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  useManageAgentsStore,
  type AgentPublishVisibility,
} from "@/features/manage-agents/model/store";
import { formatCount } from "@/shared/lib/plural";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooterActions,
  DialogFooterNote,
  DialogSurface,
} from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";

const VISIBILITY_OPTIONS: readonly {
  value: AgentPublishVisibility;
  label: string;
}[] = [
  { value: "link", label: "По ссылке" },
  { value: "all", label: "В библиотеку" },
];

export interface AgentPublishDialogProps {
  agent: AgentRecord | null;
}

/**
 * Диалог публикации агента (`modal-md-w: 480px`).
 * Инструкция в библиотеке всегда открыта; пользователь управляет только
 * видимостью и приложением баз знаний.
 */
export function AgentPublishDialog({ agent }: AgentPublishDialogProps) {
  const publishDialog = useManageAgentsStore((state) => state.publishDialog);
  const closePublishDialog = useManageAgentsStore(
    (state) => state.closePublishDialog
  );
  const setPublishVisibility = useManageAgentsStore(
    (state) => state.setPublishVisibility
  );
  const setPublishAttachKnowledgeBases = useManageAgentsStore(
    (state) => state.setPublishAttachKnowledgeBases
  );
  const togglePublishKbId = useManageAgentsStore(
    (state) => state.togglePublishKbId
  );
  const setPublishChangelog = useManageAgentsStore(
    (state) => state.setPublishChangelog
  );

  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
  const { publishAgent } = useAgentMutations();

  const isOpen =
    publishDialog.open && agent !== null && publishDialog.agentId === agent.id;

  if (!agent) {
    return null;
  }

  const attachedKbs = knowledgeBases.filter((kb) =>
    agent.kbIds.includes(kb.id)
  );
  const isPublished = Boolean(agent.publication);
  const title = isPublished ? "Что видят в библиотеке" : "Опубликовать агента";
  const submitLabel = isPublished
    ? "Обновить"
    : publishDialog.visibility === "link"
      ? "Опубликовать по ссылке"
      : "Опубликовать";

  const kbSubtitle = publishDialog.attachKnowledgeBases
    ? publishDialog.selectedKbIds.length > 0
      ? `Приложено ${formatCount(publishDialog.selectedKbIds.length, ["база знаний", "базы знаний", "баз знаний"])}`
      : "Отметьте, какие базы знаний приложить"
    : `Не прикладываются · ${formatCount(attachedKbs.length, ["база остаётся", "базы остаются", "баз остаются"])} у вас`;

  function handleSubmit() {
    if (!agent) return;
    publishAgent(agent, {
      visibility: publishDialog.visibility,
      attachKnowledgeBases: publishDialog.attachKnowledgeBases,
      selectedKbIds: publishDialog.selectedKbIds,
      changelog: publishDialog.changelog,
    });
    closePublishDialog();
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closePublishDialog();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="publish"
          title={title}
          subtitle={
            publishDialog.visibility === "all"
              ? "Агента найдут в библиотеке по названию и категории"
              : "Увидят только те, у кого есть ссылка"
          }
          closable
          onClose={closePublishDialog}
          footer={
            <>
              <DialogFooterNote>
                Память и чаты остаются только у вас
              </DialogFooterNote>
              <DialogFooterActions>
                <Button variant="ghost" size="sm" onClick={closePublishDialog}>
                  Отмена
                </Button>
                <Button variant="primary" size="sm" onClick={handleSubmit}>
                  {submitLabel}
                </Button>
              </DialogFooterActions>
            </>
          }
        >
          <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pb-[var(--space-4)]">
            <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-line bg-bg p-[var(--space-3)]">
              <AgentGlyph icon={agent.icon} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[length:var(--text-sm)] font-semibold text-ink">
                  {agent.name}
                </div>
                <div className="truncate text-[length:var(--text-xs)] text-subtle">
                  {agent.description || "Без описания"}
                </div>
              </div>
              <span className="text-[length:var(--text-xs)] text-subtle tabular-nums">
                {`v${(agent.publication?.version ?? 0) + 1}`}
              </span>
            </div>

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] text-muted">
                Доступность
              </span>
              <SegmentedControl
                label="Доступность публикации"
                options={VISIBILITY_OPTIONS}
                value={publishDialog.visibility}
                onValueChange={setPublishVisibility}
              />
            </div>

            <div className="flex flex-col gap-[var(--space-2)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
              <div className="flex items-center justify-between gap-[var(--space-3)]">
                <div className="min-w-0 flex-1">
                  <div className="text-[length:var(--text-sm)] font-medium text-ink">
                    Приложить базы знаний
                  </div>
                  <div className="text-[length:var(--text-xs)] text-subtle">
                    {kbSubtitle}
                  </div>
                </div>
                <Switch
                  checked={publishDialog.attachKnowledgeBases}
                  aria-label="Приложить базы знаний"
                  onCheckedChange={setPublishAttachKnowledgeBases}
                />
              </div>

              {publishDialog.attachKnowledgeBases && attachedKbs.length > 0 ? (
                <div className="flex flex-col gap-[var(--space-1-5)] border-t border-line pt-[var(--space-2)]">
                  {attachedKbs.map((kb) => {
                    const checked = publishDialog.selectedKbIds.includes(kb.id);
                    return (
                      <label
                        key={kb.id}
                        className="flex cursor-pointer items-center gap-[var(--space-2)] text-[length:var(--text-sm)] text-ink"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => togglePublishKbId(kb.id)}
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {kb.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <Field
              label="Что нового в версии"
              htmlFor="agent-publish-changelog"
            >
              <Textarea
                id="agent-publish-changelog"
                rows={3}
                value={publishDialog.changelog}
                placeholder="Коротко опишите изменения для тех, кто добавил агента…"
                onChange={(event) => setPublishChangelog(event.target.value)}
              />
            </Field>
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
