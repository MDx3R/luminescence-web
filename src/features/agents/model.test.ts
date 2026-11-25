import { describe, expect, it } from "vitest";

import { folderAgentId, folderAgentSeed } from "@/features/agents/model";

describe("строка агента папки", () => {
  it("связывает метку артборда с агентом мока", () => {
    expect(folderAgentId("an")).toBe("analyst");
    expect(folderAgentSeed("analyst")).toBe("an");
  });

  it("отсекает неизвестную метку", () => {
    expect(folderAgentId("нет")).toBeNull();
    expect(folderAgentSeed("нет")).toBeNull();
  });
});
