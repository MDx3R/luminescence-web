"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { cn } from "@/lib/utils";

function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

/** Окно поверх экрана с затемнением; ширину и раскладку задаёт className. */
function DialogContent({
  className,
  backdropClassName = "bg-ink/30",
  ...props
}: DialogPrimitive.Popup.Props & {
  /** Затемнение только этого окна. У остальных остаётся общий слой. */
  backdropClassName?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        className={cn("fixed inset-0 z-50", backdropClassName)}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100%-var(--space-10))] max-w-[calc(100%-var(--space-10))] -translate-1/2 flex-col overflow-hidden rounded-lg bg-surface shadow-dialog outline-none",
          className
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

/** Панель справа на всю высоту, поверх лёгкого затемнения: просмотр карточки. */
function DialogSheet({ className, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-ink/15" />
      <DialogPrimitive.Popup
        data-slot="dialog-sheet"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex max-w-full flex-col border-l border-line-strong bg-surface shadow-dialog outline-none",
          className
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={cn("text-title font-semibold", className)}
      {...props}
    />
  );
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export { Dialog, DialogClose, DialogContent, DialogSheet, DialogTitle };
