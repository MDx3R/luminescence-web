import { describe, expect, it } from "vitest";

import {
  boxOf,
  keepLineHighlights,
  mergeLineRects,
  overlapsBox,
  placeAnchoredPopup,
  spreadStackedTops,
  withoutBlockRect,
  type Box,
} from "@/features/documents/editor/line-geometry";

function box(left: number, top: number, right: number, bottom: number): Box {
  return boxOf({ left, top, right, bottom });
}

const viewport = box(0, 0, 1200, 800);
const column = box(100, 0, 760, 2000);
const scrollport = box(80, 100, 780, 500);

describe("mergeLineRects", () => {
  it("joins word boxes of one line and keeps the next line", () => {
    expect(
      mergeLineRects([
        { left: 10, top: 10, right: 40, bottom: 30 },
        { left: 44, top: 11, right: 90, bottom: 29 },
        { left: 10, top: 36, right: 70, bottom: 56 },
      ])
    ).toEqual([box(10, 10, 90, 30), box(10, 36, 70, 56)]);
  });
});

describe("placeAnchoredPopup", () => {
  const popup = { width: 260, height: 180 };

  it("sits just above the visible line and keeps the line start", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(140, 200, 400, 220)],
        scrollport,
        column,
        popup,
        viewport,
      })
    ).toEqual({ left: 140, top: 12, side: "above" });
  });

  it("drops below when nothing fits above the line", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(140, 20, 400, 40)],
        scrollport: box(80, 0, 780, 800),
        column,
        popup,
        viewport,
      })
    ).toEqual({ left: 140, top: 48, side: "below" });
  });

  it("anchors a long selection above the on-screen slice", () => {
    const place = placeAnchoredPopup({
      lines: [
        box(130, -240, 640, -220),
        box(180, 220, 640, 240),
        box(130, 900, 640, 920),
      ],
      scrollport,
      column,
      popup,
      viewport,
    });
    expect(place).toEqual({ left: 180, top: 32, side: "above" });
  });

  it("ignores the paragraph start when the column is taller than the window", () => {
    expect(
      placeAnchoredPopup({
        lines: [
          box(140, -900, 640, -880),
          box(160, 360, 640, 380),
          box(140, 1400, 640, 1420),
        ],
        scrollport: box(80, -1200, 780, 3000),
        column: box(100, -1200, 760, 3000),
        popup,
        viewport,
      })
    ).toEqual({ left: 160, top: 172, side: "above" });
  });

  it("stays hidden while the selection is off screen", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(140, -400, 400, -380)],
        scrollport,
        column,
        popup,
        viewport,
      })
    ).toBeNull();
  });

  it("clamps the popup inside the editor column", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(620, 200, 740, 220)],
        scrollport,
        column,
        popup: { width: 400, height: 80 },
        viewport,
      })
    ).toEqual({ left: 360, top: 112, side: "above" });
  });
});

describe("withoutBlockRect", () => {
  it("drops a paragraph box that would swallow the lines", () => {
    expect(
      withoutBlockRect([
        box(10, 10, 80, 30),
        box(10, 36, 70, 56),
        box(10, 10, 80, 400),
      ])
    ).toEqual([box(10, 10, 80, 30), box(10, 36, 70, 56)]);
  });
});

describe("spreadStackedTops", () => {
  it("shifts a second icon down when both land on the same line", () => {
    expect(
      spreadStackedTops(
        [
          { id: "a", top: 10 },
          { id: "b", top: 10 },
          { id: "c", top: 80 },
        ],
        24,
        4
      )
    ).toEqual([
      { id: "a", top: 10 },
      { id: "b", top: 38 },
      { id: "c", top: 80 },
    ]);
  });

  it("pushes the next icon further when the shift would cover it", () => {
    expect(
      spreadStackedTops(
        [
          { id: "a", top: 10 },
          { id: "b", top: 10 },
          { id: "c", top: 40 },
        ],
        24,
        4
      ).map((item) => item.top)
    ).toEqual([10, 38, 66]);
  });
});

describe("keepLineHighlights", () => {
  it("keeps the line fill when an edit only crosses it", () => {
    expect(
      keepLineHighlights([box(0, 0, 200, 20)], [box(40, 0, 80, 20)])
    ).toEqual([{ ...box(0, 0, 200, 20), halo: true }]);
  });

  it("drops the halo when the rect is the edit itself", () => {
    expect(
      keepLineHighlights([box(40, 2, 80, 18)], [box(0, 0, 200, 20)])
    ).toEqual([{ ...box(40, 2, 80, 18), halo: false }]);
  });
});

describe("overlapsBox", () => {
  it("sees a selection box that lands on an agent change", () => {
    expect(overlapsBox(box(10, 10, 40, 30), box(30, 12, 80, 28))).toBe(true);
    expect(overlapsBox(box(10, 10, 40, 30), box(50, 10, 80, 30))).toBe(false);
  });
});
