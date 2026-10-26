/** Инструменты, которые можно подключить ассистенту, и их назначение. */
export const ASSISTANT_TOOLS = {
  search_sources: "ваши источники",
  web_search: "поиск в интернете",
  fetch_page: "чтение страниц",
  cite: "ссылки на фрагменты",
  scholar_search: "научные базы",
  bibliography: "оформление по ГОСТ",
  count_volume: "объём текста",
  run_code: "песочница Python",
} as const;

export type AssistantToolId = keyof typeof ASSISTANT_TOOLS;

/** Вопрос пользователю в чате доступен всегда, отключить его нельзя. */
export const ALWAYS_ON_TOOL = {
  id: "ask_user",
  description: "всегда в чате",
} as const;
