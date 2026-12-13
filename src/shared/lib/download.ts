/** Скачивание файла, собранного в браузере: экспорт пресета и документа. */
export function downloadFile(
  fileName: string,
  content: string,
  type: string
): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  // Названия сущностей могут содержать символы, запрещённые в именах файлов.
  link.download = fileName.replace(/[\\/:*?"<>|]/g, "_");
  link.click();
  // Некоторые браузеры начинают скачивание не сразу: ссылку отзываем позже.
  setTimeout(() => URL.revokeObjectURL(url));
}

/** JSON с отступами: экспорт читается и правится вручную. */
export function downloadJson(fileName: string, value: unknown): void {
  downloadFile(
    `${fileName}.json`,
    JSON.stringify(value, null, 2),
    "application/json"
  );
}
