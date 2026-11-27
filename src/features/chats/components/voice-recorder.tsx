"use client";

import { useEffect, useState } from "react";

import { formatTimer } from "@/lib/format";

/** Высоты столбиков волны, px: декоративная «запись». */
const WAVE = [
  6, 10, 14, 8, 16, 12, 6, 9, 18, 14, 10, 7, 12, 16, 9, 6, 11, 15, 8, 13, 17,
  10, 7, 12, 9, 14, 6, 10, 16, 11, 8, 13, 7, 15, 10, 6, 12, 9, 14, 8,
];

/**
 * Полоса записи голоса под полем ввода. Распознанный текст попадает в поле,
 * отправляет сообщение сам пользователь.
 */
export function VoiceRecorder({
  onCancel,
  onDone,
}: {
  onCancel: () => void;
  onDone: () => void;
}) {
  const seconds = useElapsedSeconds();

  return (
    <div className="bg-recording-soft mx-2.5 mt-0.5 flex items-center gap-2.5 rounded-lg py-1.5 pr-1.5 pl-2.5">
      <span
        aria-hidden
        className="animate-pulse-soft bg-recording size-2 shrink-0 rounded-full"
      />
      {/* Озвучивается только начало записи, а не каждая секунда. */}
      <span
        role="status"
        className="text-label text-danger-foreground whitespace-nowrap"
      >
        Слушаю
        <span aria-hidden> · {formatTimer(seconds)}</span>
      </span>
      <span
        aria-hidden
        className="flex h-5 min-w-0 flex-1 items-center gap-0.5 overflow-hidden"
      >
        {WAVE.map((height, index) => (
          <span
            key={index}
            className="animate-pulse-soft bg-recording-wave w-0.5 shrink-0 rounded-[1px]"
            style={{
              height,
              animationDelay: `${((index * 7) % 10) / 10}s`,
            }}
          />
        ))}
      </span>
      <button
        type="button"
        onClick={onCancel}
        className="text-label text-muted-foreground h-[26px] cursor-pointer rounded-md px-2 hover:bg-hover"
      >
        Отмена
      </button>
      <button
        type="button"
        onClick={onDone}
        className="bg-foreground text-label text-background hover:bg-foreground/85 h-[26px] cursor-pointer rounded-md px-2.5 font-medium"
      >
        Готово
      </button>
    </div>
  );
}

function useElapsedSeconds(): number {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return seconds;
}
