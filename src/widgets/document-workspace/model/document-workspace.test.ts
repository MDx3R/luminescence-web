import { beforeEach, describe, expect, it } from "vitest";

import { useDocumentWorkspaceStore } from "./store";

describe("useDocumentWorkspaceStore", () => {
  beforeEach(() => {
    useDocumentWorkspaceStore.getState().resetWorkspaceUi();
  });

  it("toggles right panel visibility and wide mode (380px / 520px)", () => {
    const store = useDocumentWorkspaceStore.getState();

    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(true);
    expect(useDocumentWorkspaceStore.getState().panelWide).toBe(false);

    store.togglePanelWide();
    expect(useDocumentWorkspaceStore.getState().panelWide).toBe(true);

    store.toggleRightPanel();
    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(false);

    store.setRightPanelOpen(true);
    expect(useDocumentWorkspaceStore.getState().rightPanelOpen).toBe(true);
  });

  it("switches document view mode between visual and source markdown", () => {
    const store = useDocumentWorkspaceStore.getState();

    expect(useDocumentWorkspaceStore.getState().viewMode).toBe("visual");
    store.setViewMode("source");
    expect(useDocumentWorkspaceStore.getState().viewMode).toBe("source");
    store.setViewMode("visual");
    expect(useDocumentWorkspaceStore.getState().viewMode).toBe("visual");
  });

  it("manages #Вся библиотека chip and chat orchestrator override", () => {
    const store = useDocumentWorkspaceStore.getState();

    store.setWholeLibraryChip(true);
    expect(useDocumentWorkspaceStore.getState().wholeLibraryChip).toBe(true);

    store.setSelectedOrchestratorId("nc");
    expect(useDocumentWorkspaceStore.getState().selectedOrchestratorId).toBe(
      "nc"
    );

    store.setSelectedOrchestratorId(null);
    expect(
      useDocumentWorkspaceStore.getState().selectedOrchestratorId
    ).toBeNull();
  });
});
