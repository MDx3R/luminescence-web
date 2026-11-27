import { beforeEach, describe, expect, it } from "vitest";

import {
  FOLDER_LEAD_CHAT_ID,
  INITIAL_CITATION_KEY,
  PREVIOUS_CHAT_ID,
} from "@/features/documents/chat-panel/model";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";

describe("стор панели документа", () => {
  beforeEach(() => {
    useChatPanelStore.setState({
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
    });
  });

  it("начальный кадр открывает папку, чат и первую цитату", () => {
    const state = useChatPanelStore.getState();
    expect(state.leftOpen).toBe(true);
    expect(state.rightOpen).toBe(true);
    expect(state.zone).toBe("chats");
    expect(state.view).toBe("visual");
    expect(state.activeChatId).toBe(FOLDER_LEAD_CHAT_ID);
    expect(state.previousChatId).toBe(PREVIOUS_CHAT_ID);
    expect(state.citationKey).toBe(INITIAL_CITATION_KEY);
    expect(state.wide).toBe(false);
  });

  it("повторное скрытие левой панели её возвращает", () => {
    useChatPanelStore.getState().toggleLeft();
    expect(useChatPanelStore.getState().leftOpen).toBe(false);
    useChatPanelStore.getState().toggleLeft();
    expect(useChatPanelStore.getState().leftOpen).toBe(true);
  });

  it("открытие другого чата запоминает предыдущий и закрывает цитату", () => {
    useChatPanelStore.getState().openChat("answer-metrics");
    const state = useChatPanelStore.getState();
    expect(state.activeChatId).toBe("answer-metrics");
    expect(state.previousChatId).toBe(FOLDER_LEAD_CHAT_ID);
    expect(state.citationKey).toBeNull();
    expect(state.rightOpen).toBe(true);
  });

  it("Ctrl + Tab возвращает предыдущий чат", () => {
    useChatPanelStore.getState().previousChat();
    expect(useChatPanelStore.getState().activeChatId).toBe(PREVIOUS_CHAT_ID);
    expect(useChatPanelStore.getState().previousChatId).toBe(
      FOLDER_LEAD_CHAT_ID
    );
  });

  it("пустой Enter черновик не трогает", () => {
    useChatPanelStore.getState().setDraft("   ");
    expect(useChatPanelStore.getState().sendDraft()).toBeNull();
    expect(useChatPanelStore.getState().sent).toEqual({});
  });

  it("Enter с текстом кладёт реплику и очищает поле", () => {
    useChatPanelStore.getState().setDraft("  Проверь раздел  ");
    expect(useChatPanelStore.getState().sendDraft()).toBe("Проверь раздел");
    expect(useChatPanelStore.getState().draft).toBe("");
    expect(useChatPanelStore.getState().sent[FOLDER_LEAD_CHAT_ID]).toEqual([
      "Проверь раздел",
    ]);
  });

  it("откат правки помечает файл и повтор возвращает его", () => {
    useChatPanelStore.getState().toggleEditRevert("e1");
    expect(useChatPanelStore.getState().revertedEdits.e1).toBe(true);
    useChatPanelStore.getState().toggleEditRevert("e1");
    expect(useChatPanelStore.getState().revertedEdits.e1).toBe(false);
  });

  it("новая папка не продолжает ленту курсовой", () => {
    useChatPanelStore.getState().showFolder("thesis", "vkr-plan");
    const state = useChatPanelStore.getState();
    expect(state.folderId).toBe("thesis");
    expect(state.activeChatId).toBe("vkr-plan");
    expect(state.previousChatId).toBeNull();
    expect(state.citationKey).toBeNull();
  });

  it("та же папка выбранный чат не сбрасывает", () => {
    useChatPanelStore.getState().openChat("topic-choice");
    useChatPanelStore.getState().showFolder("ml-coursework", "rag-higher-ed");
    expect(useChatPanelStore.getState().activeChatId).toBe("topic-choice");
  });

  it("источники открывают свою колонку и не уводят с документа", () => {
    useChatPanelStore.getState().toggleSources();
    expect(useChatPanelStore.getState().column).toBe("sources");
    expect(useChatPanelStore.getState().sourceZone).toBe("sources");
    useChatPanelStore.getState().setSourceZone("bases");
    expect(useChatPanelStore.getState().sourceZone).toBe("bases");
    useChatPanelStore.getState().toggleLeft();
    expect(useChatPanelStore.getState().column).toBe("folder");
    expect(useChatPanelStore.getState().leftOpen).toBe(true);
  });
});
