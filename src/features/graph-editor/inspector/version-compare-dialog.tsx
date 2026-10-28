"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import {
  describeChanges,
  takeSnapshot,
} from "@/features/graph-editor/model/versions";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";

/** Что изменилось в черновике после выбранной версии. */
export function VersionCompareDialog({
  version,
  onRestore,
  onClose,
}: {
  version: number | null;
  onRestore: (version: number) => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={version !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="w-[460px]">
        {version !== null && (
          <VersionChanges version={version} onRestore={onRestore} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function VersionChanges({
  version,
  onRestore,
}: {
  version: number;
  onRestore: (version: number) => void;
}) {
  const snapshot = useEditorStore((state) => state.snapshots[version]);
  const avatar = useEditorStore((state) => state.avatar);
  const settings = useEditorStore((state) => state.settings);
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const changes = snapshot
    ? describeChanges(
        snapshot,
        takeSnapshot({ avatar, settings, nodes, edges })
      )
    : [];

  return (
    <div className="flex min-h-0 flex-col">
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-separator pr-2.5 pl-5">
        <DialogTitle className="flex-1 text-heading">
          v{version} → черновик
        </DialogTitle>
        <IconButton label="Закрыть" tooltipAlign="end" render={<DialogClose />}>
          <X />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-5 py-4">
        {changes.length === 0 ? (
          <p className="text-ui text-subtle-foreground">
            Черновик совпадает с v{version}
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {changes.map((change) => (
              <li key={change} className="flex gap-2 text-ui leading-snug">
                <span
                  aria-hidden
                  className="mt-[7px] size-1.5 shrink-0 rounded-full bg-accent"
                />
                {change}
              </li>
            ))}
          </ul>
        )}
      </div>
      <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-separator bg-background py-3 pr-4 pl-5">
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Закрыть
        </DialogClose>
        <DialogClose
          render={
            <Button variant="primary" className="h-8 rounded-lg px-3.5" />
          }
          disabled={changes.length === 0}
          onClick={() => onRestore(version)}
        >
          Восстановить v{version}
        </DialogClose>
      </footer>
    </div>
  );
}
