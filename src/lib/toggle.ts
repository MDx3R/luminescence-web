/** Убирает значение из списка, если оно там есть, иначе добавляет в конец. */
export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}
