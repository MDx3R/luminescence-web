import type { Meta, StoryObj } from "@storybook/react-vite";

import { FolderChatPanel } from "@/features/documents/chat-panel/components/folder-chat-panel";

const meta = {
  title: "components/FolderChatPanel",
  component: FolderChatPanel,
} satisfies Meta<typeof FolderChatPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Panel: Story = {
  args: {
    title: "Обзор источников",
    leadInitial: "Р",
    participantInitial: "Н",
    children: (
      <>
        <div className="max-w-[88%] self-end rounded-[var(--radius-xl)] bg-fill px-3.5 py-2.5 text-[14px] leading-[1.5] text-ink">
          Сравни метрики качества в первой и второй главах.
        </div>
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-[14px] leading-[1.4]">
            <span
              aria-hidden
              className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-accent-tint text-[10.5px] font-semibold text-accent"
            >
              Р
            </span>
            <b className="font-semibold text-ink">Редактор папки</b>
            <span className="text-[12px] text-faint">Sonnet 5.5</span>
          </div>
          <div className="text-[14px] leading-[1.5] text-ink-body">
            <p className="m-0">
              В первой главе используется полнота поиска (Recall@5 = 0,84), во
              второй добавлена точность цитирования по источникам{" "}
              <button
                type="button"
                className="inline-flex h-4 min-w-4 cursor-pointer items-center justify-center rounded-xs border-0 bg-cite-tint px-1 align-[1px] text-[10.5px] font-medium text-cite"
              >
                1
              </button>
              .
            </p>
          </div>
        </div>
      </>
    ),
  },
};
