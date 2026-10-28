/** Скачивание файла, собранного в браузере: экспорт пресета, графа, документа. */
export function downloadFile(fileName: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** JSON с отступами: экспорт читается и правится вручную. */
export function downloadJson(fileName: string, value: unknown) {
  downloadFile(
    `${fileName}.json`,
    JSON.stringify(value, null, 2),
    "application/json"
  );
}
