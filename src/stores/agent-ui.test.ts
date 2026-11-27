import { beforeEach, describe, expect, it } from "vitest";

import {
  FOLDER_AGENTS_AGENT_ID,
  FOLDER_AGENTS_FOLDER_ID,
} from "@/features/agents/model";
import { useAgentUiStore } from "@/stores/agent-ui";

describe("кадры страницы агентов", () => {
  beforeEach(() => {
    useAgentUiStore.setState({
      place: "mine",
      mineId: "supervisor",
      folderAgent: null,
      publishId: null,
      updateId: null,
      create: null,
      renamingId: null,
    });
  });

  it("открывает мою коллекцию с научным руководителем", () => {
    const state = useAgentUiStore.getState();
    expect(state.place).toBe("mine");
    expect(state.mineId).toBe("supervisor");
    expect(state.publishId).toBeNull();
  });

  it("переключает адрес на агента папки и не оставляет публикацию", () => {
    useAgentUiStore.getState().openPublish("analyst");
    useAgentUiStore
      .getState()
      .showFolder(FOLDER_AGENTS_FOLDER_ID, FOLDER_AGENTS_AGENT_ID);
    expect(useAgentUiStore.getState()).toMatchObject({
      place: "folder",
      folderAgent: {
        folderId: FOLDER_AGENTS_FOLDER_ID,
        agentId: FOLDER_AGENTS_AGENT_ID,
      },
      publishId: null,
    });
  });

  it("возвращает коллекцию тем же адресом", () => {
    useAgentUiStore
      .getState()
      .showFolder(FOLDER_AGENTS_FOLDER_ID, FOLDER_AGENTS_AGENT_ID);
    useAgentUiStore.getState().showMine();
    expect(useAgentUiStore.getState().place).toBe("mine");
  });

  it("открывает и закрывает публикацию выбранного агента", () => {
    useAgentUiStore.getState().openPublish(FOLDER_AGENTS_AGENT_ID);
    expect(useAgentUiStore.getState().publishId).toBe(FOLDER_AGENTS_AGENT_ID);
    useAgentUiStore.getState().closePublish();
    expect(useAgentUiStore.getState().publishId).toBeNull();
  });
});
