import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  ChatSettingsPanel,
  Panel,
  PanelAvatarsButton,
  PanelChatSwitch,
  PanelCiteBadge,
  PanelComposer,
  PanelHead,
  PanelLeadChip,
  PanelMessageAssistant,
  PanelMessages,
  PanelMessageUser,
} from "@/shared/ui/panel";
import { Tile } from "@/shared/ui/tile";

const meta = {
  title: "components/Panel",
  component: Panel,
} satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

export const ChatSettings: Story = {
  render: () => (
    <ChatSettingsPanel
      orchestratorName="Научный руководитель"
      autoModel
      reasoningDepth="auto"
      contextStrategy="summarize"
      knowledgeTitle="Базы знаний папки"
      folderDocs
      knowledgeSources={[
        { isBase: true, label: "Курсовая по RAG", meta: "14" },
        { isBase: true, label: "Оформление по ГОСТ", meta: "9" },
      ]}
    />
  ),
};

export const FolderChat: Story = {
  render: () => (
    <Panel variant="chat" aria-label="Чат по папке">
      <PanelHead>
        <PanelChatSwitch icon="chat" title="Обзор источников" />
        <IconButton size="sm" label="Сменить чат">
          <Icon name="arrow-right-left" size="md" />
        </IconButton>
        <PanelAvatarsButton aria-label="Участники: Редактор и Научный руководитель">
          <Tile size="xs" tone="info">
            Р
          </Tile>
          <Tile size="xs" tone="accent">
            Н
          </Tile>
        </PanelAvatarsButton>
        <IconButton size="sm" label="Развернуть">
          <Icon name="maximize-2" size="md" />
        </IconButton>
        <IconButton size="sm" label="Скрыть панель">
          <Icon name="panel-right" size="md" />
        </IconButton>
      </PanelHead>

      <PanelMessages>
        <PanelMessageUser>
          Проверь, хватает ли источников в разделе про RAG.
        </PanelMessageUser>

        <PanelMessageAssistant
          tile={
            <Tile size="xs" tone="accent">
              А
            </Tile>
          }
          name="Аналитик литературы"
          meta="14:22"
          actions={
            <>
              <IconButton size="sm" label="Копировать">
                <Icon name="copy" size="md" />
              </IconButton>
              <IconButton size="sm" label="Повторить">
                <Icon name="rotate-cw" size="md" />
              </IconButton>
            </>
          }
        >
          <p className="m-0">
            Добавил ссылку на систематический обзор{" "}
            <PanelCiteBadge>1</PanelCiteBadge> и уточнил формулировку.
          </p>
        </PanelMessageAssistant>
      </PanelMessages>

      <PanelComposer
        rows={2}
        placeholder="Сообщение в чат папки"
        inputAriaLabel="Сообщение в чат папки"
        leftActions={
          <IconButton size="md" label="Прикрепить">
            <Icon name="paperclip" size="md" />
          </IconButton>
        }
        rightActions={
          <>
            <PanelLeadChip
              tile={
                <Tile size="xs" tone="accent">
                  Н
                </Tile>
              }
              label="Научный руководитель"
            />
            <IconButton size="md" label="Голосовой ввод">
              <Icon name="mic" size="md" />
            </IconButton>
          </>
        }
        onSend={noop}
      />
    </Panel>
  ),
};
