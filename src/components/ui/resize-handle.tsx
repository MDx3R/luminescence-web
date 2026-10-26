"use client";

import { Separator } from "react-resizable-panels";

/** Тонкая граница между панелями, за которую можно менять ширину. */
function ResizeHandle() {
  return (
    <Separator className="w-px bg-border transition-colors outline-none data-[separator=active]:bg-accent data-[separator=focus]:bg-accent data-[separator=hover]:bg-input" />
  );
}

export { ResizeHandle };
