import Link from "next/link";

import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/button";

export default function NotFound() {
  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-[var(--space-3)] bg-bg px-[var(--space-6)] text-center">
      <h1 className="m-0 text-[length:var(--text-lg)] leading-[var(--leading-snug)] font-semibold text-ink">
        Страница не найдена
      </h1>
      <Link
        href={routes.home}
        className={cn(
          buttonVariants({ variant: "primary", size: "md" }),
          "no-underline"
        )}
      >
        На главную
      </Link>
    </main>
  );
}
