import type { Meta, StoryObj } from "@storybook/react-vite";

import { Composer } from "./composer";

const noop = () => {};

const DEFAULT_AGENT = {
  initial: "Н",
  tone: "accent" as const,
  name: "Научный руководитель",
  onClick: noop,
};

const meta = {
  title: "components/Composer",
  component: Composer,
  decorators: [
    (Story, context) =>
      context.args.compact ? (
        <Story />
      ) : (
        <div className="w-[var(--column-w)] max-w-full">
          <Story />
        </div>
      ),
  ],
} satisfies Meta<typeof Composer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    rows: 2,
    placeholder: "Спросить или позвать @агента…",
    inputAriaLabel: "Сообщение агенту",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};

export const Home: Story = {
  args: {
    rows: 2,
    placeholder: "С чего начнём? # — документ или источник",
    inputAriaLabel: "Начать новый чат",
    onAttach: noop,
    folderChip: { label: "Без папки", onClick: noop },
    agentChip: {
      initial: "У",
      tone: "folder",
      name: "Универсальный",
      onClick: noop,
    },
    onMic: noop,
    onSend: noop,
  },
};

export const Compact: Story = {
  args: {
    compact: true,
    rows: 2,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};

export const Recording: Story = {
  args: {
    recording: {
      duration: "0:07",
      onCancel: noop,
      onDone: noop,
      onSend: noop,
    },
  },
};

export const WorkingAndEdits: Story = {
  args: {
    rows: 2,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
    workingAgents: [
      {
        id: "norm",
        initial: "Н",
        tone: "amber",
        name: "Нормоконтролёр",
        task: "проверяет список литературы",
      },
    ],
    fileEdits: {
      summaryLabel: "2 файла",
      expanded: false,
      onToggle: noop,
      onRejectAll: noop,
      onAcceptAll: noop,
    },
  },
};

export const TwoWorking: Story = {
  args: {
    rows: 1,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
    workingAgents: [
      {
        id: "lead",
        initial: "Н",
        tone: "accent",
        name: "Научный руководитель",
        task: "зовёт нормоконтролёра",
      },
      {
        id: "norm",
        initial: "Н",
        tone: "amber",
        name: "Нормоконтролёр",
        task: "оформление по ГОСТ",
      },
    ],
  },
};

export const ManyAgents: Story = {
  args: {
    rows: 1,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
    workingGroup: {
      summaryLabel: "5 агентов",
      faces: [
        { initial: "Н", tone: "accent" },
        { initial: "М", tone: "info" },
        { initial: "А", tone: "amber" },
      ],
      expanded: false,
      onToggle: noop,
    },
  },
};

export const ManyAgentsOpen: Story = {
  args: {
    rows: 1,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
    workingGroup: {
      summaryLabel: "5 агентов",
      faces: [
        { initial: "Н", tone: "accent" },
        { initial: "М", tone: "info" },
        { initial: "А", tone: "amber" },
      ],
      expanded: true,
      onToggle: noop,
      agents: [
        {
          id: "lead",
          initial: "Н",
          tone: "accent",
          name: "Научный руководитель",
          task: "зовёт методолога",
          clickable: true,
          onClick: noop,
        },
        {
          id: "method",
          initial: "М",
          tone: "info",
          name: "Методолог",
          task: "проверяет гипотезы",
          clickable: true,
          onClick: noop,
        },
      ],
    },
  },
};

export const EditsOpen: Story = {
  args: {
    rows: 1,
    placeholder: "Сообщение в чат папки",
    inputAriaLabel: "Сообщение в чат папки",
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
    fileEdits: {
      summaryLabel: "2 файла",
      expanded: true,
      onToggle: noop,
      onRejectAll: noop,
      onAcceptAll: noop,
      files: [
        {
          id: "f1",
          path: "глава-1.md",
          add: "+12",
          del: "−3",
          onOpen: noop,
          onAccept: noop,
          onReject: noop,
        },
        {
          id: "f2",
          path: "список-литературы.md",
          add: "+4",
          del: "−1",
          onOpen: noop,
          onAccept: noop,
          onReject: noop,
        },
      ],
    },
  },
};

export const SourceSelected: Story = {
  args: {
    draftSegments: [
      { type: "source", text: "#ГОСТ Р 7.0.100-2018" },
      { text: " проверь оформление ссылок" },
    ],
    onAttach: noop,
    allLibraryChip: {
      label: "Вся библиотека",
      closeLabel: "Убрать «Вся библиотека»",
      onClose: noop,
    },
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};

export const AgentMention: Story = {
  args: {
    draftSegments: [
      { type: "agent", text: "@Аналитик литературы" },
      { text: " посмотри список литературы" },
    ],
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};

export const WithAttachments: Story = {
  args: {
    rows: 2,
    placeholder: "Спросить о прикреплённых файлах…",
    inputAriaLabel: "Сообщение агенту",
    attachments: [
      { id: "f1", name: "Черновик_главы.pdf", onRemove: noop },
      { id: "f2", name: "Данные_эксперимента.csv", onRemove: noop },
    ],
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};

export const WithAttachmentsOverflow: Story = {
  args: {
    rows: 2,
    placeholder: "Спросить о прикреплённых файлах…",
    inputAriaLabel: "Сообщение агенту",
    attachments: [
      { id: "f1", name: "Черновик_главы.pdf", onRemove: noop },
      { id: "f2", name: "Данные_эксперимента.csv", onRemove: noop },
      { id: "f3", name: "Методика_оценки.docx", onRemove: noop },
      { id: "f4", name: "ГОСТ_7_0_100.pdf", onRemove: noop },
      { id: "f5", name: "Заметки_к_теме.md", onRemove: noop },
    ],
    onAttach: noop,
    agentChip: DEFAULT_AGENT,
    onMic: noop,
    onSend: noop,
  },
};
