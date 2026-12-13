import { create } from "zustand";

type HomeNewsState = {
  dismissed: boolean;
  dismiss: () => void;
  reset: () => void;
};

/**
 * Новость на главной скрывается до перезагрузки вкладки.
 * Состояние живёт в клиентском хранилище, чтобы уход на другой экран и возврат
 * не возвращали закрытую пилюлю.
 */
export const useHomeNewsStore = create<HomeNewsState>()((set) => ({
  dismissed: false,
  dismiss: () => set({ dismissed: true }),
  reset: () => set({ dismissed: false }),
}));

export function isHomeNewsDismissed(): boolean {
  return useHomeNewsStore.getState().dismissed;
}

export function dismissHomeNews(): void {
  useHomeNewsStore.getState().dismiss();
}

export function resetHomeNews(): void {
  useHomeNewsStore.getState().reset();
}
