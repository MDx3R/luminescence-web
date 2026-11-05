import { describe, expect, it } from "vitest";

import {
  boxOf,
  mergeLineRects,
  overlapsBox,
  placeAnchoredPopup,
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

  it("sits just under the visible line and keeps the line start", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(140, 200, 400, 220)],
        scrollport,
        column,
        popup,
        viewport,
      })
    ).toEqual({ left: 140, top: 228, side: "below" });
  });

  it("flips above when the popup would leave the viewport", () => {
    expect(
      placeAnchoredPopup({
        lines: [box(140, 700, 400, 720)],
        scrollport: box(80, 0, 780, 800),
        column,
        popup,
        viewport,
      })
    ).toEqual({ left: 140, top: 512, side: "above" });
  });

  it("anchors a long selection to the slice inside the scrollport", () => {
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
    expect(place).toEqual({ left: 180, top: 248, side: "below" });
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
    ).toEqual({ left: 360, top: 228, side: "below" });
  });
});

describe("overlapsBox", () => {
  it("sees a selection box that lands on an agent change", () => {
    expect(overlapsBox(box(10, 10, 40, 30), box(30, 12, 80, 28))).toBe(true);
    expect(overlapsBox(box(10, 10, 40, 30), box(50, 10, 80, 30))).toBe(false);
  });
});
