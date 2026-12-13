import { beforeEach, describe, expect, it } from "vitest";

import { useDocumentWorkspaceStore } from "./store";

describe("useDocumentWorkspaceStore", () => {
  beforeEach(() => {
    useDocumentWorkspaceStore.getState().resetWorkspaceUi();
  });

  it("toggles right panel visibility and switches between chat and agents tabs", () => {
    const store = useDocumentWorkspaceStore.getState();

    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(true);
    expect(useDocumentWorkspaceStore.getState().rightPanelTab).toBe("chat");

    store.openAgentsTab();
    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(true);
    expect(useDocumentWorkspaceStore.getState().rightPanelTab).toBe("agents");

    // Повторное нажатие на кнопку агентов возвращает вкладку чата.
    store.openAgentsTab();
    expect(useDocumentWorkspaceStore.getState().rightPanelTab).toBe("chat");

    store.toggleRightPanel();
    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(false);

    store.openAgentsTab();
    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(true);
    expect(useDocumentWorkspaceStore.getState().rightPanelTab).toBe("agents");
  });

  it("manages #Вся библиотека chip and model inherit/override state", () => {
    const store = useDocumentWorkspaceStore.getState();

    store.setWholeLibraryChip(true);
    expect(useDocumentWorkspaceStore.getState().wholeLibraryChip).toBe(true);

    store.setModelPickerOpen(true);
    store.setSelectedModelId("claude-sonnet-4-6");
    expect(useDocumentWorkspaceStore.getState().selectedModelId).toBe(
      "claude-sonnet-4-6"
    );
    expect(useDocumentWorkspaceStore.getState().modelPickerOpen).toBe(false);

    // Возврат к наследованию модели агента/папки.
    store.setSelectedModelId(null);
    expect(useDocumentWorkspaceStore.getState().selectedModelId).toBeNull();
  });

  it("resets memory draft when switching active agent", () => {
    const store = useDocumentWorkspaceStore.getState();

    store.setMemoryDraft("Использовать ГОСТ 2018");
    expect(useDocumentWorkspaceStore.getState().memoryDraft).toBe(
      "Использовать ГОСТ 2018"
    );

    store.setSelectedAgentId("agent-2");
    expect(useDocumentWorkspaceStore.getState().selectedAgentId).toBe(
      "agent-2"
    );
    expect(useDocumentWorkspaceStore.getState().memoryDraft).toBe("");
  });
});
