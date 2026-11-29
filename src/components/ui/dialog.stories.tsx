import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const meta = {
  title: "components/Dialog",
  component: Dialog,
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function DeleteFolderPreview() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer} className="relative">
      <Dialog open>
        <DialogContent
          container={container}
          backdropClassName="hidden"
          initialFocus={false}
          className="static max-h-none w-[var(--dialog-w)] max-w-none translate-0 p-[var(--space-4)]"
        >
          <DialogTitle className="mb-[var(--space-3)]">
            Удалить папку
          </DialogTitle>
          <p className="mb-[var(--space-4)] text-ui text-ink">
            Папка «ML-курсовая» и чаты в ней исчезнут из списка.
          </p>
          <div className="flex justify-end gap-[var(--space-2)]">
            <Button variant="ghost">Отмена</Button>
            <Button variant="danger">Удалить</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const Closed: Story = {
  render: () => (
    <Dialog>
      <button
        type="button"
        className="h-[var(--row-h)] rounded-sm px-[var(--space-3)] text-ui-row"
      >
        Удалить папку
      </button>
    </Dialog>
  ),
};

export const Open: Story = {
  render: () => <DeleteFolderPreview />,
};
