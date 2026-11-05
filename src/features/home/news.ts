/**
 * Новость на главной скрыта до перезагрузки вкладки.
 * Уход на другой экран и возврат её не возвращают: модуль живёт,
 * пока страница не загрузится заново.
 */
let dismissed = false;

export function isHomeNewsDismissed(): boolean {
  return dismissed;
}

export function dismissHomeNews(): void {
  dismissed = true;
}
