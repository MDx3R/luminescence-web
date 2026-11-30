import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ComposerBox } from "@/features/chats/components/composer";
import { ComposerBanner } from "@/features/chats/components/composer-banner";
import { HashMentionList } from "@/features/chats/components/hash-mentions";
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
  sendReady = false,
  compact = false,
}: {
  showFolder?: boolean;
  sourcesLabel?: string;
  sourcesColor?: string;
  modelLabel?: string;
  modelAuto?: boolean;
  sendReady?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 px-2 pt-1 pb-2">
      <IconButton label="Прикрепить файл" size="md">
        <Icon name="paperclip" size={compact ? "md" : "lg"} />
      </IconButton>
      {showFolder && (
        <button
          type="button"
          aria-label="Где создать чат"
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent pr-2 pl-[5px] text-[12px] leading-[1.35] text-ink"
        >
          <span className="inline-flex size-5 items-center justify-center rounded-sm bg-fill text-[10.5px] font-semibold text-muted">
            Б
          </span>
          Без папки
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        </button>
      )}
      <button
        type="button"
        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent px-2 text-[12px] leading-[1.35] text-ink"
      >
        <span className="inline-flex" style={{ color: sourcesColor }}>
          <Icon name="sources" size={compact ? "sm" : "md"} />
        </span>
        {sourcesLabel}
        {!compact && (
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        )}
      </button>
      <span className="flex-1 basis-4" />
      {!compact && (
        <>
          <button
            type="button"
            aria-label="Оркестратор: Универсальный"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent px-2 text-[12px] leading-[1.35] text-ink"
          >
            <span className="inline-flex size-5 items-center justify-center rounded-sm bg-accent-tint text-[10.5px] font-semibold text-accent">
              У
            </span>
            Универсальный
            <Icon name="chevron-down" size="sm" className="text-subtle" />
          </button>
          <span aria-hidden className="h-4 w-px bg-line" />
        </>
      )}
      <button
        type="button"
        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent px-2 text-[12px] leading-[1.35] font-medium text-accent-ink"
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
        disabled={!sendReady}
        className={
          sendReady
            ? "inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
            : "inline-flex size-[var(--control-sm)] cursor-default items-center justify-center rounded-pill border-0 bg-line p-0 text-faint"
        }
      >
        <Icon name="send" size="md" />
      </button>
    </div>
  );
}

const SAMPLE_SOURCES: Source[] = [
  {
    id: "s1",
    name: "Обзор методов машинного обучения.pdf",
    kind: "file",
    origin: "PDF",
    folderIds: ["ml"],
    tags: [],
    version: 1,
  },
  {
    id: "s2",
    name: "Систематический обзор RAG-систем.pdf",
    kind: "file",
    origin: "PDF",
    folderIds: ["ml"],
    tags: [],
    version: 1,
  },
];

export const IdleHome: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-4 pt-3 pb-1">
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
        <VoiceRecorder onCancel={noop} onDone={noop} />
      </ComposerBox>
    </div>
  ),
};

export const MentionPanel: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <HashMentionList
        query=""
        sources={SAMPLE_SOURCES}
        selected={0}
        onHover={noop}
        onPick={noop}
      />
    </div>
  ),
};

export const SourceList: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <HashMentionList
        query="обзор"
        sources={SAMPLE_SOURCES}
        selected={0}
        onHover={noop}
        onPick={noop}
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
          worker={{
            initial: "А",
            name: "Аналитик литературы",
            task: "сверяет цитаты из главы 1",
          }}
          edits={{ label: "3 файла" }}
        />
        <label className="relative block px-4 pt-3 pb-1">
          <textarea
            rows={2}
            placeholder="Спросите что-нибудь… # — документ или источник"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ComposerBar />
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
          worker={{
            initial: "А",
            name: "Аналитик литературы",
            task: "и ещё 1 агент работают",
          }}
          edits={null}
        />
        <ComposerBar />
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
          worker={{
            initial: "А",
            name: "Аналитик литературы",
            task: "и ещё 3 агента работают",
          }}
          edits={null}
        />
        <ComposerBar />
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
          worker={{
            initial: "А",
            name: "Аналитик литературы",
            task: "ищет источники · 2 мин",
          }}
          edits={null}
        />
        <ComposerBar />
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
          edits={{ label: "3 файла" }}
        />
        <ComposerBar />
      </ComposerBox>
    </div>
  ),
};

export const HashField: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-4 pt-3 pb-1">
          <textarea
            rows={2}
            defaultValue="Проверь выводы по #Обзор методов машинного обучения.pdf"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none"
          />
        </label>
        <ComposerBar sendReady />
      </ComposerBox>
    </div>
  ),
};

export const SourceSelected: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-4 pt-3 pb-1">
          <textarea
            rows={2}
            placeholder="Спросите что-нибудь… # — документ или источник"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ComposerBar sourcesLabel="2 источника" />
      </ComposerBox>
    </div>
  ),
};

export const AgentMention: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[720px]">
      <ComposerBox>
        <label className="relative block px-4 pt-3 pb-1">
          <textarea
            rows={2}
            defaultValue="@Методолог проверь структуру первой главы"
            className="w-full resize-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none"
          />
        </label>
        <ComposerBar sendReady />
      </ComposerBox>
    </div>
  ),
};

export const Panel: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[var(--chat-panel-w)]">
      <ComposerBox>
        <label className="relative block px-3 pt-2.5 pb-1">
          <textarea
            rows={2}
            placeholder="Спросить или позвать @агента…"
            className="w-full resize-none border-0 bg-transparent p-0 text-[14px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ComposerBar compact modelLabel="Sonnet 5.5" modelAuto={false} sendReady />
      </ComposerBox>
    </div>
  ),
};
