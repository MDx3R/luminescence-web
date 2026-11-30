import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ComposerBox } from "@/features/chats/components/composer";
import { ComposerBanner } from "@/features/chats/components/composer-banner";
import {
  AgentMentionList,
  HashMentionList,
} from "@/features/chats/components/hash-mentions";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import type { Source } from "@/features/sources/model";

const meta = {
  title: "components/Composer",
  component: ComposerBox,
} satisfies Meta<typeof ComposerBox>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

function ComposerBar({
  showFolder = false,
  sourcesLabel = "Все источники",
  sourcesColor = "var(--cite)",
  modelLabel = "Auto",
  modelAuto = true,
  compact = false,
}: {
  showFolder?: boolean;
  sourcesLabel?: string;
  sourcesColor?: string;
  modelLabel?: string;
  modelAuto?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
      <IconButton label="Прикрепить файл" size="md">
        <Icon name="paperclip" size="lg" />
      </IconButton>
      {showFolder && (
        <button
          type="button"
          aria-label="Где создать чат"
          className="inline-flex h-7 cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] text-muted"
        >
          <span className="inline-flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-sm bg-fill text-[10.5px] font-semibold text-muted">
            Б
          </span>
          Без папки
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        </button>
      )}
      <button
        type="button"
        className="inline-flex h-7 cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] text-ink"
      >
        <span className="inline-flex" style={{ color: sourcesColor }}>
          <Icon name="sources" size="md" />
        </span>
        {sourcesLabel}
        {!compact && (
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        )}
      </button>
      <span className="flex-1 basis-[var(--space-4)]" />
      {!compact && (
        <>
          <button
            type="button"
            aria-label="Оркестратор: Универсальный"
            className="inline-flex h-7 cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] text-ink"
          >
            <span className="inline-flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-sm bg-accent-tint text-[10.5px] font-semibold text-accent">
              У
            </span>
            Универсальный
            <Icon name="chevron-down" size="sm" className="text-subtle" />
          </button>
          <span aria-hidden className="h-[var(--icon-md)] w-px bg-line-strong" />
        </>
      )}
      <button
        type="button"
        className="inline-flex h-7 cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] font-medium text-accent-ink"
      >
        {modelAuto && <Icon name="quick-actions" size="md" />}
        {modelLabel}
        <Icon name="chevron-down" size="sm" className="text-subtle" />
      </button>
      {!compact && (
        <IconButton label="Голосовой ввод" size="md">
          <Icon name="mic" size="lg" />
        </IconButton>
      )}
      <button
        type="button"
        aria-label="Отправить"
        className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
      >
        <Icon name="send" size="md" />
      </button>
    </div>
  );
}

const SAMPLE_SOURCES: Source[] = [
  {
    id: "s1",
    name: "ГОСТ Р 7.0.100-2018",
    kind: "file",
    origin: "WEB",
    folderIds: ["Требования"],
    tags: ["#вуз/положения"],
    version: 1,
  },
  {
    id: "s2",
    name: "Препринт arXiv 2409.01234",
    kind: "file",
    origin: "PDF",
    folderIds: ["Теория, Препринты"],
    tags: ["#курсовая/обзоры", "#препринт"],
    version: 1,
  },
];

const SAMPLE_AGENTS = [
  {
    id: "a1",
    initial: "А",
    name: "Аналитик литературы",
    description: "Обзор и библиография",
  },
  {
    id: "a2",
    initial: "М",
    name: "Методолог",
    description: "Проектирует исследование",
  },
] as const;

export const IdleHome: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение агенту</span>
          <textarea
            rows={2}
            placeholder="С чего начнём? # — документ или источник"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ComposerBar showFolder />
      </ComposerBox>
    </div>
  ),
};

export const Recording: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <VoiceRecorder initialSeconds={7} onCancel={noop} onDone={noop} />
      </ComposerBox>
    </div>
  ),
};

export const MentionPanel: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <AgentMentionList
        agents={SAMPLE_AGENTS}
        selected={0}
        onPick={noop}
        className="static"
      />
    </div>
  ),
};

export const SourceList: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <HashMentionList
        query="гост"
        sources={SAMPLE_SOURCES}
        selected={0}
        onHover={noop}
        onPick={noop}
        className="static"
      />
    </div>
  ),
};

export const WorkingAndEdits: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <ComposerBanner
          worker={null}
          workers={[
            {
              initial: "Н",
              name: "Нормоконтролёр",
              task: "проверяет список литературы",
              tone: "amber",
            },
          ]}
          edits={{ label: "2 файла" }}
        />
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение в чат папки</span>
          <textarea
            rows={2}
            placeholder="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div className="flex flex-wrap items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
          <IconButton label="Прикрепить документ или файл" size="md">
            <Icon name="paperclip" size="lg" />
          </IconButton>
          <span className="flex-1 basis-[var(--space-4)]" />
          <button
            type="button"
            aria-label="Отправить"
            className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
          >
            <Icon name="send" size="md" />
          </button>
        </div>
      </ComposerBox>
    </div>
  ),
};

export const TwoWorking: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <ComposerBanner
          worker={null}
          workers={[
            {
              initial: "Н",
              name: "Научный руководитель",
              task: "зовёт нормоконтролёра",
              tone: "accent",
            },
            {
              initial: "Н",
              name: "Нормоконтролёр",
              task: "позвал Научный руководитель · оформление по ГОСТ",
              tone: "amber",
            },
          ]}
          edits={null}
        />
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение в чат папки</span>
          <textarea
            rows={1}
            placeholder="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
      </ComposerBox>
    </div>
  ),
};

export const ManyAgents: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <ComposerBanner
          worker={null}
          workersSummary={{
            label: "5 агентов",
            faces: [
              { initial: "Н", tone: "accent" },
              { initial: "М", tone: "info" },
              { initial: "А", tone: "amber" },
            ],
            open: false,
          }}
          edits={null}
        />
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение в чат папки</span>
          <textarea
            rows={1}
            placeholder="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
      </ComposerBox>
    </div>
  ),
};

export const ManyAgentsOpen: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <ComposerBanner
          worker={null}
          workersSummary={{
            label: "5 агентов",
            faces: [
              { initial: "Н", tone: "accent" },
              { initial: "М", tone: "info" },
              { initial: "А", tone: "amber" },
            ],
            open: true,
          }}
          workers={[
            {
              initial: "Н",
              name: "Научный руководитель",
              task: "зовёт методолога",
              tone: "accent",
              status: "working",
            },
            {
              initial: "М",
              name: "Методолог",
              task: "ждёт ответ про выборку",
              tone: "info",
              status: "wait",
            },
            {
              initial: "А",
              name: "Аналитик литературы",
              task: "обзор источников",
              tone: "amber",
              status: "done",
            },
            {
              initial: "Н",
              name: "Нормоконтролёр",
              task: "не открылся файл ГОСТ",
              tone: "danger",
              status: "error",
            },
            {
              initial: "Р",
              name: "Редактор",
              task: "правка аннотации",
              tone: "wait",
              status: "working",
            },
          ]}
          edits={null}
        />
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение в чат папки</span>
          <textarea
            rows={1}
            placeholder="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
      </ComposerBox>
    </div>
  ),
};

export const EditsOpen: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <ComposerBanner
          worker={null}
          edits={{
            label: "2 файла",
            open: true,
            files: [
              { path: "глава-1.md", added: 12, removed: 3 },
              { path: "список-литературы.md", added: 4, removed: 1 },
            ],
          }}
        />
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <span className="sr-only">Сообщение в чат папки</span>
          <textarea
            rows={1}
            placeholder="Сообщение в чат папки"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
      </ComposerBox>
    </div>
  ),
};

export const HashField: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <textarea
            rows={2}
            defaultValue="# гост"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none"
          />
        </label>
        <ComposerBar />
      </ComposerBox>
    </div>
  ),
};

export const SourceSelected: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <div className="px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <div className="min-h-[48px] text-[16px] leading-[1.5]">
            Сверь оформление с{" "}
            <span className="mx-[var(--space-0-5)] inline-flex h-6 items-center rounded-pill bg-cite-tint px-[var(--space-2)] align-top text-[16px] leading-none font-normal text-cite">
              #ГОСТ Р 7.0.100
            </span>
          </div>
        </div>
        <ComposerBar />
      </ComposerBox>
    </div>
  ),
};

export const AgentMention: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <div className="px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <div className="min-h-[48px] text-[16px] leading-[1.5]">
            <span className="mx-[var(--space-0-5)] inline-flex h-6 items-center rounded-pill bg-accent-tint px-[var(--space-2)] align-top text-[16px] leading-none font-normal text-accent-ink">
              @Аналитик литературы
            </span>{" "}
            посмотри список литературы
          </div>
        </div>
        <ComposerBar />
      </ComposerBox>
    </div>
  ),
};

export const Panel: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[var(--chat-panel-w)]">
      <ComposerBox>
        <label className="relative block px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <textarea
            rows={2}
            placeholder="Спросить или позвать @агента…"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ComposerBar compact modelLabel="Sonnet 5.5" modelAuto={false} />
      </ComposerBox>
    </div>
  ),
};
