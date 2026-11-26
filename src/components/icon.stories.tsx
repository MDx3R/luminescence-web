import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";

const meta = {
  title: "components/Icon",
  component: Icon,
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Logo: Story = {
  args: { name: "logo-dot", size: "sm" },
};

export const Blob: Story = {
  args: { name: "quick-actions", size: "md" },
};

export const agents_sm: Story = {
  args: { name: "agents", size: "sm", className: "text-muted" },
};

export const agents_md: Story = {
  args: { name: "agents", size: "md", className: "text-muted" },
};

export const agents_lg: Story = {
  args: { name: "agents", size: "lg", className: "text-muted" },
};

export const align_left_sm: Story = {
  args: { name: "align-left", size: "sm", className: "text-muted" },
};

export const align_left_md: Story = {
  args: { name: "align-left", size: "md", className: "text-muted" },
};

export const align_left_lg: Story = {
  args: { name: "align-left", size: "lg", className: "text-muted" },
};

export const arrow_down_up_sm: Story = {
  args: { name: "arrow-down-up", size: "sm", className: "text-muted" },
};

export const arrow_down_up_md: Story = {
  args: { name: "arrow-down-up", size: "md", className: "text-muted" },
};

export const arrow_down_up_lg: Story = {
  args: { name: "arrow-down-up", size: "lg", className: "text-muted" },
};

export const arrow_left_sm: Story = {
  args: { name: "arrow-left", size: "sm", className: "text-muted" },
};

export const arrow_left_md: Story = {
  args: { name: "arrow-left", size: "md", className: "text-muted" },
};

export const arrow_left_lg: Story = {
  args: { name: "arrow-left", size: "lg", className: "text-muted" },
};

export const arrow_right_sm: Story = {
  args: { name: "arrow-right", size: "sm", className: "text-muted" },
};

export const arrow_right_md: Story = {
  args: { name: "arrow-right", size: "md", className: "text-muted" },
};

export const arrow_right_lg: Story = {
  args: { name: "arrow-right", size: "lg", className: "text-muted" },
};

export const arrow_right_left_sm: Story = {
  args: { name: "arrow-right-left", size: "sm", className: "text-muted" },
};

export const arrow_right_left_md: Story = {
  args: { name: "arrow-right-left", size: "md", className: "text-muted" },
};

export const arrow_right_left_lg: Story = {
  args: { name: "arrow-right-left", size: "lg", className: "text-muted" },
};

export const arrow_up_down_sm: Story = {
  args: { name: "arrow-up-down", size: "sm", className: "text-muted" },
};

export const arrow_up_down_md: Story = {
  args: { name: "arrow-up-down", size: "md", className: "text-muted" },
};

export const arrow_up_down_lg: Story = {
  args: { name: "arrow-up-down", size: "lg", className: "text-muted" },
};

export const arrow_up_right_sm: Story = {
  args: { name: "arrow-up-right", size: "sm", className: "text-muted" },
};

export const arrow_up_right_md: Story = {
  args: { name: "arrow-up-right", size: "md", className: "text-muted" },
};

export const arrow_up_right_lg: Story = {
  args: { name: "arrow-up-right", size: "lg", className: "text-muted" },
};

export const asterisk_sm: Story = {
  args: { name: "asterisk", size: "sm", className: "text-muted" },
};

export const asterisk_md: Story = {
  args: { name: "asterisk", size: "md", className: "text-muted" },
};

export const asterisk_lg: Story = {
  args: { name: "asterisk", size: "lg", className: "text-muted" },
};

export const bell_sm: Story = {
  args: { name: "bell", size: "sm", className: "text-muted" },
};

export const bell_md: Story = {
  args: { name: "bell", size: "md", className: "text-muted" },
};

export const bell_lg: Story = {
  args: { name: "bell", size: "lg", className: "text-muted" },
};

export const book_sm: Story = {
  args: { name: "book", size: "sm", className: "text-muted" },
};

export const book_md: Story = {
  args: { name: "book", size: "md", className: "text-muted" },
};

export const book_lg: Story = {
  args: { name: "book", size: "lg", className: "text-muted" },
};

export const bookmark_sm: Story = {
  args: { name: "bookmark", size: "sm", className: "text-muted" },
};

export const bookmark_md: Story = {
  args: { name: "bookmark", size: "md", className: "text-muted" },
};

export const bookmark_lg: Story = {
  args: { name: "bookmark", size: "lg", className: "text-muted" },
};

export const calendar_sm: Story = {
  args: { name: "calendar", size: "sm", className: "text-muted" },
};

export const calendar_md: Story = {
  args: { name: "calendar", size: "md", className: "text-muted" },
};

export const calendar_lg: Story = {
  args: { name: "calendar", size: "lg", className: "text-muted" },
};

export const chart_column_sm: Story = {
  args: { name: "chart-column", size: "sm", className: "text-muted" },
};

export const chart_column_md: Story = {
  args: { name: "chart-column", size: "md", className: "text-muted" },
};

export const chart_column_lg: Story = {
  args: { name: "chart-column", size: "lg", className: "text-muted" },
};

export const chat_sm: Story = {
  args: { name: "chat", size: "sm", className: "text-muted" },
};

export const chat_md: Story = {
  args: { name: "chat", size: "md", className: "text-muted" },
};

export const chat_lg: Story = {
  args: { name: "chat", size: "lg", className: "text-muted" },
};

export const chat_graph_sm: Story = {
  args: { name: "chat-graph", size: "sm", className: "text-muted" },
};

export const chat_graph_md: Story = {
  args: { name: "chat-graph", size: "md", className: "text-muted" },
};

export const chat_graph_lg: Story = {
  args: { name: "chat-graph", size: "lg", className: "text-muted" },
};

export const check_sm: Story = {
  args: { name: "check", size: "sm", className: "text-muted" },
};

export const check_md: Story = {
  args: { name: "check", size: "md", className: "text-muted" },
};

export const check_lg: Story = {
  args: { name: "check", size: "lg", className: "text-muted" },
};

export const chevron_down_sm: Story = {
  args: { name: "chevron-down", size: "sm", className: "text-muted" },
};

export const chevron_down_md: Story = {
  args: { name: "chevron-down", size: "md", className: "text-muted" },
};

export const chevron_down_lg: Story = {
  args: { name: "chevron-down", size: "lg", className: "text-muted" },
};

export const chevron_left_sm: Story = {
  args: { name: "chevron-left", size: "sm", className: "text-muted" },
};

export const chevron_left_md: Story = {
  args: { name: "chevron-left", size: "md", className: "text-muted" },
};

export const chevron_left_lg: Story = {
  args: { name: "chevron-left", size: "lg", className: "text-muted" },
};

export const chevron_right_sm: Story = {
  args: { name: "chevron-right", size: "sm", className: "text-muted" },
};

export const chevron_right_md: Story = {
  args: { name: "chevron-right", size: "md", className: "text-muted" },
};

export const chevron_right_lg: Story = {
  args: { name: "chevron-right", size: "lg", className: "text-muted" },
};

export const circle_alert_sm: Story = {
  args: { name: "circle-alert", size: "sm", className: "text-muted" },
};

export const circle_alert_md: Story = {
  args: { name: "circle-alert", size: "md", className: "text-muted" },
};

export const circle_alert_lg: Story = {
  args: { name: "circle-alert", size: "lg", className: "text-muted" },
};

export const circle_question_mark_sm: Story = {
  args: { name: "circle-question-mark", size: "sm", className: "text-muted" },
};

export const circle_question_mark_md: Story = {
  args: { name: "circle-question-mark", size: "md", className: "text-muted" },
};

export const circle_question_mark_lg: Story = {
  args: { name: "circle-question-mark", size: "lg", className: "text-muted" },
};

export const circle_user_sm: Story = {
  args: { name: "circle-user", size: "sm", className: "text-muted" },
};

export const circle_user_md: Story = {
  args: { name: "circle-user", size: "md", className: "text-muted" },
};

export const circle_user_lg: Story = {
  args: { name: "circle-user", size: "lg", className: "text-muted" },
};

export const circle_x_sm: Story = {
  args: { name: "circle-x", size: "sm", className: "text-muted" },
};

export const circle_x_md: Story = {
  args: { name: "circle-x", size: "md", className: "text-muted" },
};

export const circle_x_lg: Story = {
  args: { name: "circle-x", size: "lg", className: "text-muted" },
};

export const clock_sm: Story = {
  args: { name: "clock", size: "sm", className: "text-muted" },
};

export const clock_md: Story = {
  args: { name: "clock", size: "md", className: "text-muted" },
};

export const clock_lg: Story = {
  args: { name: "clock", size: "lg", className: "text-muted" },
};

export const close_sm: Story = {
  args: { name: "close", size: "sm", className: "text-muted" },
};

export const close_md: Story = {
  args: { name: "close", size: "md", className: "text-muted" },
};

export const close_lg: Story = {
  args: { name: "close", size: "lg", className: "text-muted" },
};

export const cloud_sm: Story = {
  args: { name: "cloud", size: "sm", className: "text-muted" },
};

export const cloud_md: Story = {
  args: { name: "cloud", size: "md", className: "text-muted" },
};

export const cloud_lg: Story = {
  args: { name: "cloud", size: "lg", className: "text-muted" },
};

export const code_sm: Story = {
  args: { name: "code", size: "sm", className: "text-muted" },
};

export const code_md: Story = {
  args: { name: "code", size: "md", className: "text-muted" },
};

export const code_lg: Story = {
  args: { name: "code", size: "lg", className: "text-muted" },
};

export const comment_sm: Story = {
  args: { name: "comment", size: "sm", className: "text-muted" },
};

export const comment_md: Story = {
  args: { name: "comment", size: "md", className: "text-muted" },
};

export const comment_lg: Story = {
  args: { name: "comment", size: "lg", className: "text-muted" },
};

export const compass_sm: Story = {
  args: { name: "compass", size: "sm", className: "text-muted" },
};

export const compass_md: Story = {
  args: { name: "compass", size: "md", className: "text-muted" },
};

export const compass_lg: Story = {
  args: { name: "compass", size: "lg", className: "text-muted" },
};

export const compose_sm: Story = {
  args: { name: "compose", size: "sm", className: "text-muted" },
};

export const compose_md: Story = {
  args: { name: "compose", size: "md", className: "text-muted" },
};

export const compose_lg: Story = {
  args: { name: "compose", size: "lg", className: "text-muted" },
};

export const copy_sm: Story = {
  args: { name: "copy", size: "sm", className: "text-muted" },
};

export const copy_md: Story = {
  args: { name: "copy", size: "md", className: "text-muted" },
};

export const copy_lg: Story = {
  args: { name: "copy", size: "lg", className: "text-muted" },
};

export const database_sm: Story = {
  args: { name: "database", size: "sm", className: "text-muted" },
};

export const database_md: Story = {
  args: { name: "database", size: "md", className: "text-muted" },
};

export const database_lg: Story = {
  args: { name: "database", size: "lg", className: "text-muted" },
};

export const document_sm: Story = {
  args: { name: "document", size: "sm", className: "text-muted" },
};

export const document_md: Story = {
  args: { name: "document", size: "md", className: "text-muted" },
};

export const document_lg: Story = {
  args: { name: "document", size: "lg", className: "text-muted" },
};

export const download_sm: Story = {
  args: { name: "download", size: "sm", className: "text-muted" },
};

export const download_md: Story = {
  args: { name: "download", size: "md", className: "text-muted" },
};

export const download_lg: Story = {
  args: { name: "download", size: "lg", className: "text-muted" },
};

export const ellipsis_sm: Story = {
  args: { name: "ellipsis", size: "sm", className: "text-muted" },
};

export const ellipsis_md: Story = {
  args: { name: "ellipsis", size: "md", className: "text-muted" },
};

export const ellipsis_lg: Story = {
  args: { name: "ellipsis", size: "lg", className: "text-muted" },
};

export const ellipsis_vertical_sm: Story = {
  args: { name: "ellipsis-vertical", size: "sm", className: "text-muted" },
};

export const ellipsis_vertical_md: Story = {
  args: { name: "ellipsis-vertical", size: "md", className: "text-muted" },
};

export const ellipsis_vertical_lg: Story = {
  args: { name: "ellipsis-vertical", size: "lg", className: "text-muted" },
};

export const eye_sm: Story = {
  args: { name: "eye", size: "sm", className: "text-muted" },
};

export const eye_md: Story = {
  args: { name: "eye", size: "md", className: "text-muted" },
};

export const eye_lg: Story = {
  args: { name: "eye", size: "lg", className: "text-muted" },
};

export const eye_off_sm: Story = {
  args: { name: "eye-off", size: "sm", className: "text-muted" },
};

export const eye_off_md: Story = {
  args: { name: "eye-off", size: "md", className: "text-muted" },
};

export const eye_off_lg: Story = {
  args: { name: "eye-off", size: "lg", className: "text-muted" },
};

export const file_text_sm: Story = {
  args: { name: "file-text", size: "sm", className: "text-muted" },
};

export const file_text_md: Story = {
  args: { name: "file-text", size: "md", className: "text-muted" },
};

export const file_text_lg: Story = {
  args: { name: "file-text", size: "lg", className: "text-muted" },
};

export const flask_conical_sm: Story = {
  args: { name: "flask-conical", size: "sm", className: "text-muted" },
};

export const flask_conical_md: Story = {
  args: { name: "flask-conical", size: "md", className: "text-muted" },
};

export const flask_conical_lg: Story = {
  args: { name: "flask-conical", size: "lg", className: "text-muted" },
};

export const folder_sm: Story = {
  args: { name: "folder", size: "sm", className: "text-muted" },
};

export const folder_md: Story = {
  args: { name: "folder", size: "md", className: "text-muted" },
};

export const folder_lg: Story = {
  args: { name: "folder", size: "lg", className: "text-muted" },
};

export const folder_open_sm: Story = {
  args: { name: "folder-open", size: "sm", className: "text-muted" },
};

export const folder_open_md: Story = {
  args: { name: "folder-open", size: "md", className: "text-muted" },
};

export const folder_open_lg: Story = {
  args: { name: "folder-open", size: "lg", className: "text-muted" },
};

export const funnel_sm: Story = {
  args: { name: "funnel", size: "sm", className: "text-muted" },
};

export const funnel_md: Story = {
  args: { name: "funnel", size: "md", className: "text-muted" },
};

export const funnel_lg: Story = {
  args: { name: "funnel", size: "lg", className: "text-muted" },
};

export const globe_sm: Story = {
  args: { name: "globe", size: "sm", className: "text-muted" },
};

export const globe_md: Story = {
  args: { name: "globe", size: "md", className: "text-muted" },
};

export const globe_lg: Story = {
  args: { name: "globe", size: "lg", className: "text-muted" },
};

export const graduation_cap_sm: Story = {
  args: { name: "graduation-cap", size: "sm", className: "text-muted" },
};

export const graduation_cap_md: Story = {
  args: { name: "graduation-cap", size: "md", className: "text-muted" },
};

export const graduation_cap_lg: Story = {
  args: { name: "graduation-cap", size: "lg", className: "text-muted" },
};

export const hash_sm: Story = {
  args: { name: "hash", size: "sm", className: "text-muted" },
};

export const hash_md: Story = {
  args: { name: "hash", size: "md", className: "text-muted" },
};

export const hash_lg: Story = {
  args: { name: "hash", size: "lg", className: "text-muted" },
};

export const heart_sm: Story = {
  args: { name: "heart", size: "sm", className: "text-muted" },
};

export const heart_md: Story = {
  args: { name: "heart", size: "md", className: "text-muted" },
};

export const heart_lg: Story = {
  args: { name: "heart", size: "lg", className: "text-muted" },
};

export const image_sm: Story = {
  args: { name: "image", size: "sm", className: "text-muted" },
};

export const image_md: Story = {
  args: { name: "image", size: "md", className: "text-muted" },
};

export const image_lg: Story = {
  args: { name: "image", size: "lg", className: "text-muted" },
};

export const info_sm: Story = {
  args: { name: "info", size: "sm", className: "text-muted" },
};

export const info_md: Story = {
  args: { name: "info", size: "md", className: "text-muted" },
};

export const info_lg: Story = {
  args: { name: "info", size: "lg", className: "text-muted" },
};

export const languages_sm: Story = {
  args: { name: "languages", size: "sm", className: "text-muted" },
};

export const languages_md: Story = {
  args: { name: "languages", size: "md", className: "text-muted" },
};

export const languages_lg: Story = {
  args: { name: "languages", size: "lg", className: "text-muted" },
};

export const layers_sm: Story = {
  args: { name: "layers", size: "sm", className: "text-muted" },
};

export const layers_md: Story = {
  args: { name: "layers", size: "md", className: "text-muted" },
};

export const layers_lg: Story = {
  args: { name: "layers", size: "lg", className: "text-muted" },
};

export const layout_grid_sm: Story = {
  args: { name: "layout-grid", size: "sm", className: "text-muted" },
};

export const layout_grid_md: Story = {
  args: { name: "layout-grid", size: "md", className: "text-muted" },
};

export const layout_grid_lg: Story = {
  args: { name: "layout-grid", size: "lg", className: "text-muted" },
};

export const library_sm: Story = {
  args: { name: "library", size: "sm", className: "text-muted" },
};

export const library_md: Story = {
  args: { name: "library", size: "md", className: "text-muted" },
};

export const library_lg: Story = {
  args: { name: "library", size: "lg", className: "text-muted" },
};

export const lightbulb_sm: Story = {
  args: { name: "lightbulb", size: "sm", className: "text-muted" },
};

export const lightbulb_md: Story = {
  args: { name: "lightbulb", size: "md", className: "text-muted" },
};

export const lightbulb_lg: Story = {
  args: { name: "lightbulb", size: "lg", className: "text-muted" },
};

export const link_sm: Story = {
  args: { name: "link", size: "sm", className: "text-muted" },
};

export const link_md: Story = {
  args: { name: "link", size: "md", className: "text-muted" },
};

export const link_lg: Story = {
  args: { name: "link", size: "lg", className: "text-muted" },
};

export const list_sm: Story = {
  args: { name: "list", size: "sm", className: "text-muted" },
};

export const list_md: Story = {
  args: { name: "list", size: "md", className: "text-muted" },
};

export const list_lg: Story = {
  args: { name: "list", size: "lg", className: "text-muted" },
};

export const loader_circle_sm: Story = {
  args: { name: "loader-circle", size: "sm", className: "text-muted" },
};

export const loader_circle_md: Story = {
  args: { name: "loader-circle", size: "md", className: "text-muted" },
};

export const loader_circle_lg: Story = {
  args: { name: "loader-circle", size: "lg", className: "text-muted" },
};

export const lock_sm: Story = {
  args: { name: "lock", size: "sm", className: "text-muted" },
};

export const lock_md: Story = {
  args: { name: "lock", size: "md", className: "text-muted" },
};

export const lock_lg: Story = {
  args: { name: "lock", size: "lg", className: "text-muted" },
};

export const logo_dot_sm: Story = {
  args: { name: "logo-dot", size: "sm", className: "text-muted" },
};

export const logo_dot_md: Story = {
  args: { name: "logo-dot", size: "md", className: "text-muted" },
};

export const logo_dot_lg: Story = {
  args: { name: "logo-dot", size: "lg", className: "text-muted" },
};

export const markdown_sm: Story = {
  args: { name: "markdown", size: "sm", className: "text-muted" },
};

export const markdown_md: Story = {
  args: { name: "markdown", size: "md", className: "text-muted" },
};

export const markdown_lg: Story = {
  args: { name: "markdown", size: "lg", className: "text-muted" },
};

export const maximize_2_sm: Story = {
  args: { name: "maximize-2", size: "sm", className: "text-muted" },
};

export const maximize_2_md: Story = {
  args: { name: "maximize-2", size: "md", className: "text-muted" },
};

export const maximize_2_lg: Story = {
  args: { name: "maximize-2", size: "lg", className: "text-muted" },
};

export const message_circle_dashed_sm: Story = {
  args: { name: "message-circle-dashed", size: "sm", className: "text-muted" },
};

export const message_circle_dashed_md: Story = {
  args: { name: "message-circle-dashed", size: "md", className: "text-muted" },
};

export const message_circle_dashed_lg: Story = {
  args: { name: "message-circle-dashed", size: "lg", className: "text-muted" },
};

export const mic_sm: Story = {
  args: { name: "mic", size: "sm", className: "text-muted" },
};

export const mic_md: Story = {
  args: { name: "mic", size: "md", className: "text-muted" },
};

export const mic_lg: Story = {
  args: { name: "mic", size: "lg", className: "text-muted" },
};

export const minimize_2_sm: Story = {
  args: { name: "minimize-2", size: "sm", className: "text-muted" },
};

export const minimize_2_md: Story = {
  args: { name: "minimize-2", size: "md", className: "text-muted" },
};

export const minimize_2_lg: Story = {
  args: { name: "minimize-2", size: "lg", className: "text-muted" },
};

export const music_sm: Story = {
  args: { name: "music", size: "sm", className: "text-muted" },
};

export const music_md: Story = {
  args: { name: "music", size: "md", className: "text-muted" },
};

export const music_lg: Story = {
  args: { name: "music", size: "lg", className: "text-muted" },
};

export const panel_left_sm: Story = {
  args: { name: "panel-left", size: "sm", className: "text-muted" },
};

export const panel_left_md: Story = {
  args: { name: "panel-left", size: "md", className: "text-muted" },
};

export const panel_left_lg: Story = {
  args: { name: "panel-left", size: "lg", className: "text-muted" },
};

export const panel_right_sm: Story = {
  args: { name: "panel-right", size: "sm", className: "text-muted" },
};

export const panel_right_md: Story = {
  args: { name: "panel-right", size: "md", className: "text-muted" },
};

export const panel_right_lg: Story = {
  args: { name: "panel-right", size: "lg", className: "text-muted" },
};

export const paperclip_sm: Story = {
  args: { name: "paperclip", size: "sm", className: "text-muted" },
};

export const paperclip_md: Story = {
  args: { name: "paperclip", size: "md", className: "text-muted" },
};

export const paperclip_lg: Story = {
  args: { name: "paperclip", size: "lg", className: "text-muted" },
};

export const pause_sm: Story = {
  args: { name: "pause", size: "sm", className: "text-muted" },
};

export const pause_md: Story = {
  args: { name: "pause", size: "md", className: "text-muted" },
};

export const pause_lg: Story = {
  args: { name: "pause", size: "lg", className: "text-muted" },
};

export const pencil_sm: Story = {
  args: { name: "pencil", size: "sm", className: "text-muted" },
};

export const pencil_md: Story = {
  args: { name: "pencil", size: "md", className: "text-muted" },
};

export const pencil_lg: Story = {
  args: { name: "pencil", size: "lg", className: "text-muted" },
};

export const pin_sm: Story = {
  args: { name: "pin", size: "sm", className: "text-muted" },
};

export const pin_md: Story = {
  args: { name: "pin", size: "md", className: "text-muted" },
};

export const pin_lg: Story = {
  args: { name: "pin", size: "lg", className: "text-muted" },
};

export const pin_off_sm: Story = {
  args: { name: "pin-off", size: "sm", className: "text-muted" },
};

export const pin_off_md: Story = {
  args: { name: "pin-off", size: "md", className: "text-muted" },
};

export const pin_off_lg: Story = {
  args: { name: "pin-off", size: "lg", className: "text-muted" },
};

export const plus_sm: Story = {
  args: { name: "plus", size: "sm", className: "text-muted" },
};

export const plus_md: Story = {
  args: { name: "plus", size: "md", className: "text-muted" },
};

export const plus_lg: Story = {
  args: { name: "plus", size: "lg", className: "text-muted" },
};

export const presets_sm: Story = {
  args: { name: "presets", size: "sm", className: "text-muted" },
};

export const presets_md: Story = {
  args: { name: "presets", size: "md", className: "text-muted" },
};

export const presets_lg: Story = {
  args: { name: "presets", size: "lg", className: "text-muted" },
};

export const quick_actions_sm: Story = {
  args: { name: "quick-actions", size: "sm", className: "text-muted" },
};

export const quick_actions_md: Story = {
  args: { name: "quick-actions", size: "md", className: "text-muted" },
};

export const quick_actions_lg: Story = {
  args: { name: "quick-actions", size: "lg", className: "text-muted" },
};

export const quote_sm: Story = {
  args: { name: "quote", size: "sm", className: "text-muted" },
};

export const quote_md: Story = {
  args: { name: "quote", size: "md", className: "text-muted" },
};

export const quote_lg: Story = {
  args: { name: "quote", size: "lg", className: "text-muted" },
};

export const refresh_cw_sm: Story = {
  args: { name: "refresh-cw", size: "sm", className: "text-muted" },
};

export const refresh_cw_md: Story = {
  args: { name: "refresh-cw", size: "md", className: "text-muted" },
};

export const refresh_cw_lg: Story = {
  args: { name: "refresh-cw", size: "lg", className: "text-muted" },
};

export const rocket_sm: Story = {
  args: { name: "rocket", size: "sm", className: "text-muted" },
};

export const rocket_md: Story = {
  args: { name: "rocket", size: "md", className: "text-muted" },
};

export const rocket_lg: Story = {
  args: { name: "rocket", size: "lg", className: "text-muted" },
};

export const rotate_cw_sm: Story = {
  args: { name: "rotate-cw", size: "sm", className: "text-muted" },
};

export const rotate_cw_md: Story = {
  args: { name: "rotate-cw", size: "md", className: "text-muted" },
};

export const rotate_cw_lg: Story = {
  args: { name: "rotate-cw", size: "lg", className: "text-muted" },
};

export const route_sm: Story = {
  args: { name: "route", size: "sm", className: "text-muted" },
};

export const route_md: Story = {
  args: { name: "route", size: "md", className: "text-muted" },
};

export const route_lg: Story = {
  args: { name: "route", size: "lg", className: "text-muted" },
};

export const save_sm: Story = {
  args: { name: "save", size: "sm", className: "text-muted" },
};

export const save_md: Story = {
  args: { name: "save", size: "md", className: "text-muted" },
};

export const save_lg: Story = {
  args: { name: "save", size: "lg", className: "text-muted" },
};

export const scale_sm: Story = {
  args: { name: "scale", size: "sm", className: "text-muted" },
};

export const scale_md: Story = {
  args: { name: "scale", size: "md", className: "text-muted" },
};

export const scale_lg: Story = {
  args: { name: "scale", size: "lg", className: "text-muted" },
};

export const search_sm: Story = {
  args: { name: "search", size: "sm", className: "text-muted" },
};

export const search_md: Story = {
  args: { name: "search", size: "md", className: "text-muted" },
};

export const search_lg: Story = {
  args: { name: "search", size: "lg", className: "text-muted" },
};

export const send_sm: Story = {
  args: { name: "send", size: "sm", className: "text-muted" },
};

export const send_md: Story = {
  args: { name: "send", size: "md", className: "text-muted" },
};

export const send_lg: Story = {
  args: { name: "send", size: "lg", className: "text-muted" },
};

export const settings_sm: Story = {
  args: { name: "settings", size: "sm", className: "text-muted" },
};

export const settings_md: Story = {
  args: { name: "settings", size: "md", className: "text-muted" },
};

export const settings_lg: Story = {
  args: { name: "settings", size: "lg", className: "text-muted" },
};

export const shield_check_sm: Story = {
  args: { name: "shield-check", size: "sm", className: "text-muted" },
};

export const shield_check_md: Story = {
  args: { name: "shield-check", size: "md", className: "text-muted" },
};

export const shield_check_lg: Story = {
  args: { name: "shield-check", size: "lg", className: "text-muted" },
};

export const sigma_sm: Story = {
  args: { name: "sigma", size: "sm", className: "text-muted" },
};

export const sigma_md: Story = {
  args: { name: "sigma", size: "md", className: "text-muted" },
};

export const sigma_lg: Story = {
  args: { name: "sigma", size: "lg", className: "text-muted" },
};

export const sliders_horizontal_sm: Story = {
  args: { name: "sliders-horizontal", size: "sm", className: "text-muted" },
};

export const sliders_horizontal_md: Story = {
  args: { name: "sliders-horizontal", size: "md", className: "text-muted" },
};

export const sliders_horizontal_lg: Story = {
  args: { name: "sliders-horizontal", size: "lg", className: "text-muted" },
};

export const sources_sm: Story = {
  args: { name: "sources", size: "sm", className: "text-muted" },
};

export const sources_md: Story = {
  args: { name: "sources", size: "md", className: "text-muted" },
};

export const sources_lg: Story = {
  args: { name: "sources", size: "lg", className: "text-muted" },
};

export const sparkles_sm: Story = {
  args: { name: "sparkles", size: "sm", className: "text-muted" },
};

export const sparkles_md: Story = {
  args: { name: "sparkles", size: "md", className: "text-muted" },
};

export const sparkles_lg: Story = {
  args: { name: "sparkles", size: "lg", className: "text-muted" },
};

export const star_sm: Story = {
  args: { name: "star", size: "sm", className: "text-muted" },
};

export const star_md: Story = {
  args: { name: "star", size: "md", className: "text-muted" },
};

export const star_lg: Story = {
  args: { name: "star", size: "lg", className: "text-muted" },
};

export const tag_sm: Story = {
  args: { name: "tag", size: "sm", className: "text-muted" },
};

export const tag_md: Story = {
  args: { name: "tag", size: "md", className: "text-muted" },
};

export const tag_lg: Story = {
  args: { name: "tag", size: "lg", className: "text-muted" },
};

export const target_sm: Story = {
  args: { name: "target", size: "sm", className: "text-muted" },
};

export const target_md: Story = {
  args: { name: "target", size: "md", className: "text-muted" },
};

export const target_lg: Story = {
  args: { name: "target", size: "lg", className: "text-muted" },
};

export const trash_2_sm: Story = {
  args: { name: "trash-2", size: "sm", className: "text-muted" },
};

export const trash_2_md: Story = {
  args: { name: "trash-2", size: "md", className: "text-muted" },
};

export const trash_2_lg: Story = {
  args: { name: "trash-2", size: "lg", className: "text-muted" },
};

export const triangle_alert_sm: Story = {
  args: { name: "triangle-alert", size: "sm", className: "text-muted" },
};

export const triangle_alert_md: Story = {
  args: { name: "triangle-alert", size: "md", className: "text-muted" },
};

export const triangle_alert_lg: Story = {
  args: { name: "triangle-alert", size: "lg", className: "text-muted" },
};

export const type_sm: Story = {
  args: { name: "type", size: "sm", className: "text-muted" },
};

export const type_md: Story = {
  args: { name: "type", size: "md", className: "text-muted" },
};

export const type_lg: Story = {
  args: { name: "type", size: "lg", className: "text-muted" },
};

export const undo_2_sm: Story = {
  args: { name: "undo-2", size: "sm", className: "text-muted" },
};

export const undo_2_md: Story = {
  args: { name: "undo-2", size: "md", className: "text-muted" },
};

export const undo_2_lg: Story = {
  args: { name: "undo-2", size: "lg", className: "text-muted" },
};

export const upload_sm: Story = {
  args: { name: "upload", size: "sm", className: "text-muted" },
};

export const upload_md: Story = {
  args: { name: "upload", size: "md", className: "text-muted" },
};

export const upload_lg: Story = {
  args: { name: "upload", size: "lg", className: "text-muted" },
};
