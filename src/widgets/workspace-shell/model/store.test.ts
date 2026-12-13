import { beforeEach, describe, expect, it } from "vitest";

import { useWorkspaceShellStore } from "./store";

describe("useWorkspaceShellStore", () => {
  beforeEach(() => {
    useWorkspaceShellStore.setState({
      sidebarOpen: true,
      activeFolderId: "folder-ml",
      activeRailSection: "folders",
      folderSettingsOpen: false,
    });
  });

  it("toggles sidebar visibility", () => {
    useWorkspaceShellStore.getState().toggleSidebar();
    expect(useWorkspaceShellStore.getState().sidebarOpen).toBe(false);

    useWorkspaceShellStore.getState().toggleSidebar();
    expect(useWorkspaceShellStore.getState().sidebarOpen).toBe(true);
  });

  it("opens sidebar when switching rail section", () => {
    useWorkspaceShellStore.getState().setSidebarOpen(false);
    useWorkspaceShellStore.getState().setActiveRailSection("sources");

    expect(useWorkspaceShellStore.getState().activeRailSection).toBe("sources");
    expect(useWorkspaceShellStore.getState().sidebarOpen).toBe(true);
  });

  it("switches active folder and toggles folder settings dialog", () => {
    useWorkspaceShellStore.getState().setActiveFolderId(null);
    expect(useWorkspaceShellStore.getState().activeFolderId).toBeNull();

    useWorkspaceShellStore.getState().openFolderSettings();
    expect(useWorkspaceShellStore.getState().folderSettingsOpen).toBe(true);

    useWorkspaceShellStore.getState().closeFolderSettings();
    expect(useWorkspaceShellStore.getState().folderSettingsOpen).toBe(false);
  });
});
