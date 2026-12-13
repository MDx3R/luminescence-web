import { beforeEach, describe, expect, it, vi } from "vitest";

import { useRenameItemStore } from "./store";

describe("useRenameItemStore", () => {
  beforeEach(() => {
    useRenameItemStore.setState({ target: null, draft: "" });
  });

  it("starts renaming with the initial name as draft", () => {
    useRenameItemStore
      .getState()
      .start({ kind: "chat", id: "c-1", initialName: "Обзор источников" });

    expect(useRenameItemStore.getState()).toMatchObject({
      target: { kind: "chat", id: "c-1", initialName: "Обзор источников" },
      draft: "Обзор источников",
    });
  });

  it("commits a trimmed changed name and resets state", () => {
    const onCommit = vi.fn();
    useRenameItemStore
      .getState()
      .start({ kind: "folder", id: "f-1", initialName: "ML-курсовая" });
    useRenameItemStore.getState().setDraft("  Диплом по RAG  ");

    const committed = useRenameItemStore.getState().commit(onCommit);

    expect(committed).toBe(true);
    expect(onCommit).toHaveBeenCalledWith(
      { kind: "folder", id: "f-1", initialName: "ML-курсовая" },
      "Диплом по RAG"
    );
    expect(useRenameItemStore.getState().target).toBeNull();
    expect(useRenameItemStore.getState().draft).toBe("");
  });

  it("skips commit when draft is blank or unchanged", () => {
    const onCommit = vi.fn();
    useRenameItemStore
      .getState()
      .start({ kind: "document", id: "d-1", initialName: "Глава 1.md" });
    useRenameItemStore.getState().setDraft("   ");

    expect(useRenameItemStore.getState().commit(onCommit)).toBe(false);
    expect(onCommit).not.toHaveBeenCalled();

    useRenameItemStore
      .getState()
      .start({ kind: "document", id: "d-1", initialName: "Глава 1.md" });
    expect(useRenameItemStore.getState().commit(onCommit)).toBe(false);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("cancels active rename", () => {
    useRenameItemStore
      .getState()
      .start({ kind: "kb", id: "kb-1", initialName: "База" });
    useRenameItemStore.getState().cancel();

    expect(useRenameItemStore.getState().target).toBeNull();
    expect(useRenameItemStore.getState().draft).toBe("");
  });
});
