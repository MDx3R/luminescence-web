import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-2">
      <h1 className="text-heading font-semibold">Страница не найдена</h1>
      <Link href="/" className="text-link text-ui hover:underline">
        На главную
      </Link>
    </div>
  );
}
