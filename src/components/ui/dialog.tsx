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
        className={cn("z-dialog fixed inset-0", backdropClassName)}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "z-dialog fixed top-1/2 left-1/2 flex max-h-[calc(100%-var(--space-10))] max-w-[calc(100%-var(--space-10))] -translate-1/2 flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-palette outline-none",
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
      <DialogPrimitive.Backdrop className="z-dialog bg-foreground/15 fixed inset-0" />
      <DialogPrimitive.Popup
        data-slot="dialog-sheet"
        className={cn(
          "z-dialog border-border-strong shadow-sheet fixed inset-y-0 right-0 flex max-w-full flex-col border-l bg-surface outline-none",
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
      className={cn("text-ui-title", className)}
      {...props}
    />
  );
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export { Dialog, DialogClose, DialogContent, DialogSheet, DialogTitle };
