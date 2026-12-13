import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "./tile";

const meta = {
  title: "components/Tile",
  component: Tile,
} satisfies Meta<typeof Tile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const XsAccent: Story = {
  args: { size: "xs", tone: "accent", children: "В" },
};

export const SmAccent: Story = {
  args: { size: "sm", tone: "accent", children: "В" },
};

export const MdAccent: Story = {
  args: { size: "md", tone: "accent", children: "В" },
};

export const LgAccent: Story = {
  args: { size: "lg", tone: "accent", children: "В" },
};

export const XlAccent: Story = {
  args: { size: "xl", tone: "accent", children: "В" },
};

export const MdSuccess: Story = {
  args: { size: "md", tone: "success", children: "С" },
};

export const MdInfo: Story = {
  args: { size: "md", tone: "info", children: "К" },
};

export const MdWait: Story = {
  args: { size: "md", tone: "wait", children: "М" },
};

export const MdFolder: Story = {
  args: { size: "md", tone: "folder", icon: "folder" },
};

export const MdUnread: Story = {
  args: { size: "md", tone: "info", unread: true, children: "Д" },
};

export const MdPdf: Story = {
  args: { size: "md", tone: "pdf", ext: true, children: "PDF" },
};

export const MdDoc: Story = {
  args: { size: "md", tone: "doc", ext: true, children: "DOC" },
};

export const MdXls: Story = {
  args: { size: "md", tone: "xls", ext: true, children: "XLS" },
};
