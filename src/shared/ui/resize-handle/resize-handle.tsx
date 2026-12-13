"use client";

import { Separator } from "react-resizable-panels";

/** Тонкая граница между панелями, за которую можно менять ширину. */
function ResizeHandle() {
  return (
    <Separator
      aria-valuenow={50}
      className="relative z-10 -ml-px w-px bg-line transition-colors outline-none data-[separator=active]:bg-accent data-[separator=focus]:bg-accent data-[separator=hover]:bg-line-control"
    />
  );
}

export { ResizeHandle };
