/**
 * Ответ демо-«бэкенда». Возвращает копию, чтобы правки на клиенте не меняли
 * исходные демо-данные, и сохраняет асинхронный контракт настоящего API.
 */
export function respond<T>(data: T): Promise<T> {
  return Promise.resolve(structuredClone(data));
}
