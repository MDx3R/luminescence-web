import { describe, expect, it } from "vitest";

import {
  draftSegments,
  hashQuery,
  highlightName,
  insertMention,
  isSpreadsheet,
  mentionChoices,
  mentionMeta,
} from "@/features/chats/mentions";

const sources = [
  { name: "Методичка кафедры.pdf", tags: ["вуз/методички"] },
  { name: "ГОСТ 7.32-2017.pdf", tags: ["вуз/методички"] },
  { name: "Росстат, показатели образования.xlsx", tags: ["курсовая/данные"] },
];

describe("source mentions", () => {
  it("reads the hash query only at the end of the draft", () => {
    expect(hashQuery("")).toBeNull();
    expect(hashQuery("смотри #")).toBe("");
    expect(hashQuery("смотри #метод")).toBe("метод");
    expect(hashQuery("#Методичка кафедры ")).toBeNull();
  });

  it("inserts the source and highlights only picked mentions", () => {
    const methodical = sources[0];
    if (!methodical) throw new Error("fixture");
    const draft = insertMention("Как в #метод", methodical.name);
    expect(draft).toBe("Как в #Методичка кафедры ");
    expect(draftSegments(draft, [methodical.name])).toEqual([
      { text: "Как в ", mention: false },
      { text: "#Методичка кафедры", mention: true },
      { text: " ", mention: false },
    ]);
    expect(draftSegments("#Методичка кафедры", [])).toEqual([
      { text: "#Методичка кафедры", mention: false },
    ]);
  });

  it("filters the list, bolds the hit, and tells sheets from documents", () => {
    expect(
      mentionChoices(sources, "гост", []).map((source) => source.name)
    ).toEqual(["ГОСТ 7.32-2017.pdf"]);
    expect(
      mentionChoices(sources, "", ["Методичка кафедры.pdf"]).map(
        (source) => source.name
      )
    ).toEqual(["ГОСТ 7.32-2017.pdf", "Росстат, показатели образования.xlsx"]);
    expect(highlightName("Методичка кафедры.pdf", "метод")).toEqual({
      pre: "",
      hit: "Метод",
      post: "ичка кафедры.pdf",
    });
    expect(mentionMeta(["вуз/методички"])).toBe("#методички");
    expect(isSpreadsheet("Росстат, показатели образования.xlsx")).toBe(true);
    expect(isSpreadsheet("Методичка кафедры.pdf")).toBe(false);
  });
});
