import type { ComponentCatalog } from "@/features/graph-editor/model/palette";

/** Компоненты графа, кроме агентов: агенты палитры строятся из пресетов. */
export const COMPONENT_CATALOG: ComponentCatalog = {
  tools: [
    "HTTP-запрос",
    "Запуск сабагента",
    "Песочница кода",
    "Библиография",
    "Проверка оформления",
    "Подсчёт объёма",
  ],
  groups: ["Источники (RAG)", "Веб-поиск", "Научный поиск", "MCP-сервер"],
  control: ["HILT, проверка человеком"],
};
