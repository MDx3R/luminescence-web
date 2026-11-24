"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { cn } from "@/lib/utils";

function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

/** Окно поверх экрана с затемнением; ширину и раскладку задаёт className. */
function DialogContent({
  className,
  backdropClassName = "bg-foreground/30",
  ...props
}: DialogPrimitive.Popup.Props & {
  /** Затемнение только этого окна. У остальных остаётся общий слой. */
  backdropClassName?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        className={cn("fixed inset-0 z-dialog", backdropClassName)}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-dialog flex max-h-[calc(100%-40px)] max-w-[calc(100%-40px)] -translate-1/2 flex-col overflow-hidden rounded-[14px] bg-surface shadow-modal outline-none",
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
      <DialogPrimitive.Backdrop className="fixed inset-0 z-dialog bg-foreground/15" />
      <DialogPrimitive.Popup
        data-slot="dialog-sheet"
        className={cn(
          "fixed inset-y-0 right-0 z-dialog flex max-w-full flex-col border-l border-border-strong bg-surface shadow-sheet outline-none",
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
