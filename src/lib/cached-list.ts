import type { DataTag, QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Убирает запись из списка в кэше запросов и возвращает функцию, которая
 * вернёт её на прежнее место; null, если записи нет. В демо так работает
 * удаление с «Отменить».
 */
export function removeFromCachedList<Item extends { id: string }>(
  queryClient: QueryClient,
  queryKey: DataTag<QueryKey, Item[], Error>,
  id: string
): (() => void) | null {
  const list = queryClient.getQueryData(queryKey);
  const index = list?.findIndex((item) => item.id === id) ?? -1;
  const item = list?.[index];
  if (!list || !item) return null;
  queryClient.setQueryData(queryKey, list.toSpliced(index, 1));
  return () =>
    queryClient.setQueryData(
      queryKey,
      (current) =>
        current && [...current.slice(0, index), item, ...current.slice(index)]
    );
}
