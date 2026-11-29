import Link from "next/link";

import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-2">
      <h1 className="text-ui-title font-semibold">Страница не найдена</h1>
      <Link href={routes.home} className="text-accent-ink text-ui hover:underline">
        На главную
      </Link>
    </div>
  );
}
