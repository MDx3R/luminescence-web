import { redirect } from "next/navigation";

import { COURSEWORK_GRAPH_ID } from "@/mocks/graphs";

/** В демо стартовый экран — редактор графа «Курсовая работа (стандарт)». */
export default function HomePage() {
  redirect(`/graphs/${COURSEWORK_GRAPH_ID}`);
}
