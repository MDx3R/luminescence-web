export {
  folderKeys,
  folderSettingsListQueryOptions,
  folderSettingsQueryOptions,
  folderTreeQueryOptions,
} from "./api/queries";
export {
  countWaitingChats,
  folderAggregateStatus,
  hasUnreadInFolder,
  statusLabelFor,
} from "./model/status";
export {
  attachKnowledgeBaseToFolderSettings,
  collectFolderChats,
  countFolderChats,
  countFolderDocuments,
  createFolder,
  deleteFolder,
  detachKnowledgeBaseFromFolderSettings,
  findFolder,
  markChatRead,
  markFolderRead,
  renameFolder,
  toggleFolderPin,
  updateFolderSettings,
  type CreateFolderInput,
} from "./model/tree";
export type {
  ChatEntry,
  DocumentEntry,
  FolderChatStatus,
  FolderEntry,
  FolderMutationUndoResult,
  FolderNode,
  FolderSettings,
  FolderTone,
  FolderTree,
} from "./model/types";
export {
  ChatStatusIcon,
  type ChatStatusIconProps,
} from "./ui/chat-status-icon";
export {
  FolderPicker,
  type FolderPickerFooterAction,
  type FolderPickerGroup,
  type FolderPickerItem,
  type FolderPickerProps,
  type FolderPickerStatus,
} from "./ui/folder-picker";
