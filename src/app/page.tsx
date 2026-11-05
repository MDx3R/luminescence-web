import { redirect } from "next/navigation";

import { routes } from "@/lib/routes";

/**
 * Демо начинается с чата «Как оформить список литературы»: в нём уже есть
 * ответ ассистента. Экран «Главная» на этом адресе собирают отдельно.
 */
export default function HomePage() {
  redirect(routes.chat("bibliography-format"));
}
