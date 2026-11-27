import { create } from "zustand";

import {
  FOLDER_LEAD_CHAT_ID,
  INITIAL_CITATION_KEY,
  PREVIOUS_CHAT_ID,
  messageToSend,
  nextCreatedChatName,
  swappedChat,
  toggledCitation,
} from "@/features/documents/chat-panel/model";
import type {
  DocumentView,
  PanelZone,
} from "@/features/documents/chat-panel/model";
import {
  INITIAL_REVIEW,
  NOTES_OPEN_TOAST,
  type ReviewBoard,
  decideAllFiles,
  decideChange,
  decideChapter,
  focusChange,
  stepChange,
  toggleClean,
} from "@/features/documents/chat-panel/review";
import type { SourceColumnZone } from "@/features/sources/zones";

export type CreatedChat = { id: string; name: string };

let reviewToastSeq = 0;

type ReviewStep = { board: ReviewBoard; toast: string } | null;

function flashReview(
  set: (partial: Partial<ChatPanelState>) => void,
  text: string,
  undo: ReviewBoard | null
) {
  reviewToastSeq += 1;
  set({
    reviewToast: { id: reviewToastSeq, text, undo: undo !== null },
    reviewUndo: undo,
  });
}

function applyReview(
  set: (partial: Partial<ChatPanelState>) => void,
  previous: ReviewBoard,
  step: ReviewStep
) {
  if (!step) return;
  reviewToastSeq += 1;
  set({
    review: step.board,
    filesOpen: false,
    reviewToast: { id: reviewToastSeq, text: step.toast, undo: true },
    reviewUndo: previous,
  });
}

type ChatPanelState = {
  folderId: string;
  leftOpen: boolean;
  /** Папка или колонка источников на том же документе. */
  column: "folder" | "sources";
  sourceZone: SourceColumnZone;
  selectedSourceId: string | null;
  rightOpen: boolean;
  zone: PanelZone;
  chatsExpanded: boolean;
  view: DocumentView;
  wide: boolean;
  activeChatId: string;
  previousChatId: string | null;
  createdChats: CreatedChat[];
  draft: string;
  sent: Record<string, string[]>;
  /** Ключ открытой цитаты в ленте. В начальном кадре это первая ссылка. */
  citationKey: string | null;
  revertedEdits: Record<string, boolean>;
  openSubfolders: string[];
  review: ReviewBoard;
  /** Раскрытый список файлов над полем ввода. */
  filesOpen: boolean;
  reviewToast: { id: number; text: string; undo: boolean } | null;
  reviewUndo: ReviewBoard | null;
  toggleLeft: () => void;
  toggleSources: () => void;
  setSourceZone: (zone: SourceColumnZone) => void;
  selectSource: (id: string) => void;
  toggleRight: () => void;
  setZone: (zone: PanelZone) => void;
  toggleChatsExpanded: () => void;
  setView: (view: DocumentView) => void;
  toggleWide: () => void;
  openChat: (chatId: string) => void;
  previousChat: () => void;
  setDraft: (draft: string) => void;
  /** Пустой текст не уходит. Возвращает отправленный текст или null. */
  sendDraft: () => string | null;
  toggleCitation: (key: string) => void;
  toggleEditRevert: (editId: string) => void;
  toggleSubfolder: (id: string) => void;
  focusReview: (id: string) => void;
  stepReview: (delta: number) => void;
  toggleReviewClean: () => void;
  acceptReview: (id: string) => void;
  rejectReview: (id: string) => void;
  acceptChapter: () => void;
  rejectChapter: () => void;
  acceptWaitingFiles: () => void;
  rejectWaitingFiles: () => void;
  toggleWaitingFiles: () => void;
  openNotesReview: () => void;
  undoReview: () => void;
  dismissReviewToast: (id: number) => void;
  createChat: (folderName: string) => string;
  /** Другая папка начинает со своего чата, не с ленты курсовой. */
  showFolder: (folderId: string, chatId: string | null) => void;
};

export const useChatPanelStore = create<ChatPanelState>()((set, get) => ({
  folderId: "ml-coursework",
  leftOpen: true,
  column: "folder",
  sourceZone: "sources",
  selectedSourceId: "rag-systematic-review",
  rightOpen: true,
  zone: "chats",
  chatsExpanded: false,
  view: "visual",
  wide: false,
  activeChatId: FOLDER_LEAD_CHAT_ID,
  previousChatId: PREVIOUS_CHAT_ID,
  createdChats: [],
  draft: "",
  sent: {},
  citationKey: INITIAL_CITATION_KEY,
  revertedEdits: {},
  openSubfolders: ["chapters"],
  review: INITIAL_REVIEW,
  filesOpen: false,
  reviewToast: null,
  reviewUndo: null,
  toggleLeft: () =>
    set((state) => {
      if (state.leftOpen && state.column === "sources") {
        return { column: "folder" };
      }
      return { leftOpen: !state.leftOpen, column: "folder" };
    }),
  toggleSources: () =>
    set((state) => {
      if (state.leftOpen && state.column === "sources") {
        return { leftOpen: false };
      }
      return { leftOpen: true, column: "sources" };
    }),
  setSourceZone: (sourceZone) => set({ sourceZone }),
  selectSource: (selectedSourceId) => set({ selectedSourceId }),
  toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
  setZone: (zone) => set({ zone }),
  toggleChatsExpanded: () =>
    set((state) => ({ chatsExpanded: !state.chatsExpanded })),
  setView: (view) => set({ view }),
  toggleWide: () => set((state) => ({ wide: !state.wide })),
  openChat: (chatId) =>
    set((state) => ({
      activeChatId: chatId,
      previousChatId:
        chatId === state.activeChatId
          ? state.previousChatId
          : state.activeChatId,
      rightOpen: true,
      citationKey: null,
    })),
  previousChat: () => {
    const next = swappedChat(get().activeChatId, get().previousChatId);
    if (!next) return;
    set({
      activeChatId: next.current,
      previousChatId: next.previous,
      citationKey: null,
    });
  },
  setDraft: (draft) => set({ draft }),
  sendDraft: () => {
    const text = messageToSend(get().draft);
    if (!text) return null;
    const chatId = get().activeChatId;
    set((state) => ({
      draft: "",
      sent: {
        ...state.sent,
        [chatId]: [...(state.sent[chatId] ?? []), text],
      },
    }));
    return text;
  },
  toggleCitation: (key) =>
    set((state) => ({ citationKey: toggledCitation(state.citationKey, key) })),
  toggleEditRevert: (editId) =>
    set((state) => ({
      revertedEdits: {
        ...state.revertedEdits,
        [editId]: !state.revertedEdits[editId],
      },
    })),
  toggleSubfolder: (id) =>
    set((state) => ({
      openSubfolders: state.openSubfolders.includes(id)
        ? state.openSubfolders.filter((item) => item !== id)
        : [...state.openSubfolders, id],
    })),
  focusReview: (id) =>
    set((state) => ({ review: focusChange(state.review, id) })),
  stepReview: (delta) =>
    set((state) => ({ review: stepChange(state.review, delta) })),
  toggleReviewClean: () =>
    set((state) => ({ review: toggleClean(state.review) })),
  acceptReview: (id) => {
    const board = get().review;
    applyReview(set, board, decideChange(board, id, "ok"));
  },
  rejectReview: (id) => {
    const board = get().review;
    applyReview(set, board, decideChange(board, id, "no"));
  },
  acceptChapter: () => {
    const board = get().review;
    applyReview(set, board, decideChapter(board, "ok"));
  },
  rejectChapter: () => {
    const board = get().review;
    applyReview(set, board, decideChapter(board, "no"));
  },
  acceptWaitingFiles: () => {
    const board = get().review;
    applyReview(set, board, decideAllFiles(board, "ok"));
  },
  rejectWaitingFiles: () => {
    const board = get().review;
    applyReview(set, board, decideAllFiles(board, "no"));
  },
  toggleWaitingFiles: () => set((state) => ({ filesOpen: !state.filesOpen })),
  openNotesReview: () => flashReview(set, NOTES_OPEN_TOAST, null),
  undoReview: () =>
    set((state) =>
      state.reviewUndo
        ? {
            review: state.reviewUndo,
            reviewUndo: null,
            reviewToast: null,
            filesOpen: false,
          }
        : state
    ),
  dismissReviewToast: (id) =>
    set((state) =>
      state.reviewToast?.id === id
        ? { reviewToast: null, reviewUndo: null }
        : state
    ),
  createChat: (folderName) => {
    const name = nextCreatedChatName(get().createdChats.length);
    const id = `local-${get().createdChats.length + 1}`;
    set((state) => ({
      createdChats: [{ id, name }, ...state.createdChats],
      activeChatId: id,
      previousChatId: state.activeChatId,
      zone: "chats",
      rightOpen: true,
      citationKey: null,
    }));
    return `Новый чат в «${folderName}»`;
  },
  showFolder: (folderId, chatId) => {
    if (get().folderId === folderId) return;
    set({
      folderId,
      activeChatId: chatId ?? "new",
      previousChatId: null,
      createdChats: [],
      sent: {},
      citationKey: null,
      zone: "chats",
      chatsExpanded: false,
    });
  },
}));
