"use client";

import type { AgentRecord } from "@/entities/agent";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Island, IslandChip, IslandDivider } from "@/shared/ui/island";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";

export interface AgentBottomIslandProps {
  agent: AgentRecord;
  isFolderMode: boolean;
  isReadOnlyInFolder: boolean;
  isDirty: boolean;
  onHistory: () => void;
  onSave: () => void;
  onOpenPublish?: () => void;
  onNewChat: () => void;
  onDuplicate: () => void;
  onMoveToMyAgents?: () => void;
  onCopyToMyAgents?: () => void;
  onEditGlobal?: () => void;
  onMakeLocalCopy?: () => void;
  onDelete: () => void;
}

/**
 * Нижний плавающий островок редактора агента (`agIslandProps` / `ma-bottom-island`):
 * чип публикации (в глобальном режиме), история версий, сохранение и меню «⋯».
 */
export function AgentBottomIsland({
  agent,
  isFolderMode: _isFolderMode,
  isReadOnlyInFolder,
  isDirty: _isDirty,
  onHistory: _onHistory,
  onSave: _onSave,
  onOpenPublish: _onOpenPublish,
  onNewChat,
  onDuplicate,
  onMoveToMyAgents,
  onCopyToMyAgents,
  onEditGlobal,
  onMakeLocalCopy,
  onDelete,
}: AgentBottomIslandProps) {
  const isLocal = agent.scope.kind === "local";

  return (
    <Island
      aria-label="Действия с агентом"
      className="absolute bottom-[var(--space-4)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap"
    >
      <IslandChip onClick={onNewChat}>
        <Icon name="chat" size="md" aria-hidden />
        <span>Новый чат</span>
      </IslandChip>

      <IslandDivider />

      <IconButton
        size="sm"
        label="Дублировать"
        tooltip="Дублировать"
        tooltipSide="top"
        onClick={onDuplicate}
      >
        <Icon name="copy" size="md" />
      </IconButton>

      <Menu>
        <MenuTrigger
          render={
            <IconButton size="sm" label="Ещё" tooltip="Ещё" tooltipSide="top">
              <Icon name="ellipsis" size="md" />
            </IconButton>
          }
        />
        <MenuContent
          side="top"
          align="end"
          sideOffset={8}
          className="w-[var(--popover-w)] whitespace-normal"
        >
          <MenuItem onClick={onNewChat}>
            <Icon name="chat" size="md" className="text-muted" aria-hidden />
            <span>Новый чат с агентом</span>
          </MenuItem>

          <MenuSeparator />

          {isReadOnlyInFolder ? (
            <>
              {onEditGlobal ? (
                <MenuItem onClick={onEditGlobal}>
                  <Icon
                    name="agents"
                    size="md"
                    className="text-muted"
                    aria-hidden
                  />
                  <span>Редактировать глобально</span>
                </MenuItem>
              ) : null}
              {onMakeLocalCopy ? (
                <MenuItem onClick={onMakeLocalCopy}>
                  <Icon
                    name="copy"
                    size="md"
                    className="text-muted"
                    aria-hidden
                  />
                  <span>Сделать локальную копию</span>
                </MenuItem>
              ) : null}
            </>
          ) : isLocal ? (
            <>
              <MenuItem onClick={onDuplicate}>
                <Icon
                  name="copy"
                  size="md"
                  className="text-muted"
                  aria-hidden
                />
                <span>Дублировать</span>
              </MenuItem>
              {onMoveToMyAgents ? (
                <MenuItem onClick={onMoveToMyAgents}>
                  <Icon
                    name="agents"
                    size="md"
                    className="text-muted"
                    aria-hidden
                  />
                  <span>Перенести в Мои агенты</span>
                </MenuItem>
              ) : null}
              {onCopyToMyAgents ? (
                <MenuItem onClick={onCopyToMyAgents}>
                  <Icon
                    name="copy"
                    size="md"
                    className="text-muted"
                    aria-hidden
                  />
                  <span>Сохранить копию в Мои агенты</span>
                </MenuItem>
              ) : null}
            </>
          ) : (
            <>
              <MenuItem onClick={onDuplicate}>
                <Icon
                  name="copy"
                  size="md"
                  className="text-muted"
                  aria-hidden
                />
                <span>Дублировать</span>
              </MenuItem>
            </>
          )}

          <MenuSeparator />

          <MenuItem
            onClick={onDelete}
            className="text-danger hover:bg-hover data-highlighted:bg-hover"
          >
            <Icon
              name="trash-2"
              size="md"
              className="text-danger"
              aria-hidden
            />
            <span>
              {isReadOnlyInFolder ? "Отвязать от папки" : "Удалить агента"}
            </span>
          </MenuItem>
        </MenuContent>
      </Menu>
    </Island>
  );
}
