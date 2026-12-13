import { beforeEach, describe, expect, it } from "vitest";

import {
  getRouteShellDefaults,
  resolveRailSection,
  resolveSidebarOpen,
  useWorkspaceShellStore,
} from "./store";

describe("useWorkspaceShellStore", () => {
  beforeEach(() => {
    useWorkspaceShellStore.setState({
      sidebarOpen: true,
      sidebarOverridePath: null,
      activeFolderId: "ml-coursework",
      activeFolderOverridePath: null,
      activeRailSection: "folders",
      railSectionOverridePath: null,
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

  it("returns collapsed rail-only defaults on /, /chats/*, /library, and /profile", () => {
    expect(getRouteShellDefaults("/").sidebarOpen).toBe(false);
    expect(getRouteShellDefaults("/chats/chat-gost-arxiv").sidebarOpen).toBe(
      false
    );
    expect(getRouteShellDefaults("/library").sidebarOpen).toBe(false);
    expect(getRouteShellDefaults("/profile").sidebarOpen).toBe(false);
  });

  it("returns matching rail section and folder zone for workspace routes", () => {
    expect(getRouteShellDefaults("/sources/s1")).toEqual({
      sidebarOpen: true,
      railSection: "sources",
      folderZone: "chats",
    });
    expect(getRouteShellDefaults("/agents")).toEqual({
      sidebarOpen: true,
      railSection: "agents",
      folderZone: "agents",
    });
    expect(getRouteShellDefaults("/documents/chapter-1")).toEqual({
      sidebarOpen: true,
      railSection: "folders",
      folderZone: "documents",
    });
    expect(getRouteShellDefaults("/chats/chat-gost-arxiv")).toEqual({
      sidebarOpen: false,
      railSection: "folders",
      folderZone: "chats",
    });
  });

  it("honors manual sidebar and rail overrides only on the overridden route", () => {
    expect(resolveSidebarOpen(true, "/", "/")).toBe(true);
    expect(resolveSidebarOpen(true, "/", "/library")).toBe(false);
    expect(resolveRailSection("folders", "/agents", "/agents")).toBe("folders");
    expect(resolveRailSection("folders", "/agents", "/sources/s1")).toBe(
      "sources"
    );
  });
});
