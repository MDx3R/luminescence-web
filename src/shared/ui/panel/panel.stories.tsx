import type { Meta, StoryObj } from "@storybook/react-vite";

import { IconButton } from "@/components/ui/icon-button";
import { Tile } from "@/components/ui/tile";
import { Icon } from "@/shared/ui/icon";
import {
  ChatSettingsPanel,
  Panel,
  PanelChatSwitch,
  PanelHead,
  PanelMessages,
} from "@/shared/ui/panel";

const meta = {
  title: "components/Panel",
  component: Panel,
} satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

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
        <IconButton
          size="sm"
          label="Сменить чат"
          className="size-[var(--seg-h)]"
        >
          <Icon name="arrow-right-left" size="md" />
        </IconButton>
        <button
          type="button"
          aria-label="Участники: Редактор и Научный руководитель"
          className="inline-flex flex-none cursor-pointer items-center rounded-sm border-0 bg-transparent p-[var(--space-1)] hover:bg-hover"
        >
          <span className="inline-flex flex-none items-center [&>*+*]:-ml-[var(--space-1)] [&>*+*]:shadow-[0_0_0_var(--focus-ring)_var(--bg)]">
            <Tile
              size={18}
              color="var(--info)"
              tint="var(--info-tint)"
              className="text-[length:var(--text-tile-sm)]"
            >
              Р
            </Tile>
            <Tile
              size={18}
              color="var(--accent-ink)"
              tint="var(--accent-tint)"
              className="text-[length:var(--text-tile-sm)]"
            >
              Н
            </Tile>
          </span>
        </button>
        <IconButton
          size="sm"
          label="Развернуть"
          className="size-[var(--seg-h)]"
        >
          <Icon name="maximize-2" size="md" />
        </IconButton>
        <IconButton
          size="sm"
          label="Скрыть панель"
          className="size-[var(--seg-h)]"
        >
          <Icon name="panel-right" size="md" />
        </IconButton>
      </PanelHead>

      <PanelMessages>
        <div className="m-0 box-border w-fit max-w-[calc(var(--chat-panel-w)*0.85)] self-end rounded-xl bg-fill px-[var(--space-4)] py-[var(--space-3)] text-ui text-ink">
          Проверь, хватает ли источников в разделе про RAG.
        </div>

        <div className="flex w-[var(--chat-panel-w)] max-w-full min-w-0 flex-col gap-[var(--space-2-5)]">
          <div className="flex items-center gap-[var(--space-2)] text-ui-row text-subtle">
            <Tile
              size={18}
              color="var(--accent-ink)"
              tint="var(--accent-tint)"
              className="text-[length:var(--text-tile-sm)]"
            >
              А
            </Tile>
            <strong className="font-semibold text-ink">
              Аналитик литературы
            </strong>
            <span className="text-faint">14:22</span>
          </div>

          <div className="flex min-w-0 flex-col gap-[var(--space-3)] text-ui">
            <p className="m-0">
              Добавил ссылку на систематический обзор{" "}
              <button
                type="button"
                className="mx-[var(--space-0-5)] inline-flex h-[var(--status)] cursor-pointer items-center justify-center gap-[var(--space-0-5)] rounded-sm border-0 bg-cite-tint px-[var(--space-1-5)] align-[1px] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']']"
              >
                1
              </button>{" "}
              и уточнил формулировку.
            </p>
          </div>

          <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
            <IconButton
              size="sm"
              label="Копировать"
              className="size-[var(--seg-h)]"
            >
              <Icon name="copy" size="md" />
            </IconButton>
            <IconButton
              size="sm"
              label="Повторить"
              className="size-[var(--seg-h)]"
            >
              <Icon name="rotate-cw" size="md" />
            </IconButton>
          </div>
        </div>
      </PanelMessages>

      <div className="mx-[var(--space-3)] mt-[var(--space-2-5)] mb-[var(--space-3)] box-border w-auto max-w-full rounded-xl border border-line-control bg-surface shadow-hairline">
        <div className="block min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <textarea
            rows={2}
            placeholder="Сообщение в чат папки"
            aria-label="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 font-sans text-body-sm text-ink outline-none placeholder:text-faint"
          />
        </div>
        <div className="box-content flex min-h-[calc(var(--control-sm)+var(--space-3))] flex-nowrap items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
          <IconButton
            size="md"
            label="Прикрепить"
            className="size-[var(--control-sm)] flex-none [&_svg]:size-[var(--icon-md)]"
          >
            <Icon name="paperclip" size="md" />
          </IconButton>
          <div className="ml-auto inline-flex min-w-0 items-center gap-[var(--space-1)]">
            <button
              type="button"
              className="inline-flex h-[var(--control-sm)] max-w-[calc(var(--space-12)*3)] min-w-0 flex-initial cursor-pointer items-center gap-[var(--space-1-5)] overflow-hidden rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal whitespace-nowrap text-ink hover:bg-hover"
            >
              <Tile
                size={18}
                color="var(--accent-ink)"
                tint="var(--accent-tint)"
                className="flex-none text-[length:var(--text-tile-sm)]"
              >
                Н
              </Tile>
              <span className="truncate">Научный руководитель</span>
              <Icon name="chevron-down" size="sm" className="flex-none" />
            </button>
            <IconButton
              size="md"
              label="Голосовой ввод"
              className="size-[var(--control-sm)] flex-none [&_svg]:size-[var(--icon-md)]"
            >
              <Icon name="mic" size="md" />
            </IconButton>
            <button
              type="button"
              aria-label="Отправить"
              className="inline-flex size-[var(--control-sm)] flex-none cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:bg-ink-body"
            >
              <Icon name="send" size="sm" />
            </button>
          </div>
        </div>
      </div>
    </Panel>
  ),
};
