import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-2">
      <h1 className="text-heading font-semibold">Страница не найдена</h1>
      <Link href="/" className="text-ui text-link hover:underline">
        Вернуться к редактору графа
      </Link>
    </div>
  );
}
