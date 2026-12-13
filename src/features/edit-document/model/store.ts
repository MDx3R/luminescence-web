import { create } from "zustand";

export interface ComposeSelection {
  quote: string;
  from: number;
  to: number;
}

export interface EditDocumentState {
  activeCommentId: string | null;
  composeSelection: ComposeSelection | null;
  composeDraft: string;
  replyDrafts: Record<string, string>;
  showResolvedComments: boolean;
  tocOpen: boolean;
  exportOpen: boolean;
  activeHeadingId: string | null;
  openComment: (threadId: string) => void;
  closeComment: () => void;
  startCompose: (selection: ComposeSelection) => void;
  setComposeDraft: (draft: string) => void;
  cancelCompose: () => void;
  setReplyDraft: (threadId: string, draft: string) => void;
  clearReplyDraft: (threadId: string) => void;
  toggleShowResolved: () => void;
  setTocOpen: (open: boolean) => void;
  setExportOpen: (open: boolean) => void;
  setActiveHeadingId: (headingId: string | null) => void;
  resetForDocument: () => void;
}

const INITIAL_UI_STATE = {
  activeCommentId: null,
  composeSelection: null,
  composeDraft: "",
  replyDrafts: {},
  showResolvedComments: false,
  tocOpen: false,
  exportOpen: false,
  activeHeadingId: null,
};

/** UI-состояние редактора документа: открытые комментарии, черновики, оглавление и экспорт. */
export const useEditDocumentStore = create<EditDocumentState>()((set) => ({
  ...INITIAL_UI_STATE,
  openComment: (threadId) =>
    set({ activeCommentId: threadId, composeSelection: null }),
  closeComment: () => set({ activeCommentId: null }),
  startCompose: (selection) =>
    set({
      composeSelection: selection,
      composeDraft: "",
      activeCommentId: null,
    }),
  setComposeDraft: (draft) => set({ composeDraft: draft }),
  cancelCompose: () => set({ composeSelection: null, composeDraft: "" }),
  setReplyDraft: (threadId, draft) =>
    set((state) => ({
      replyDrafts: { ...state.replyDrafts, [threadId]: draft },
    })),
  clearReplyDraft: (threadId) =>
    set((state) => {
      const nextDrafts = { ...state.replyDrafts };
      delete nextDrafts[threadId];
      return { replyDrafts: nextDrafts };
    }),
  toggleShowResolved: () =>
    set((state) => ({ showResolvedComments: !state.showResolvedComments })),
  setTocOpen: (open) => set({ tocOpen: open }),
  setExportOpen: (open) => set({ exportOpen: open }),
  setActiveHeadingId: (headingId) => set({ activeHeadingId: headingId }),
  resetForDocument: () => set({ ...INITIAL_UI_STATE }),
}));
