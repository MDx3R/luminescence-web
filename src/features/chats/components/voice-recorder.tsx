"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { formatTimer } from "@/lib/format";

const WAVE_PATH =
  "M3.82 8.00V12.00 M11.44 7.00V13.00 M19.05 5.50V14.50 M26.70 3.50V16.50 M34.31 6.00V14.00 M41.93 2.00V18.00 M49.57 4.50V15.50 M57.19 7.50V12.50 M64.80 3.00V17.00 M72.45 6.50V13.50 M80.06 8.00V12.00 M87.68 4.00V16.00 M95.32 1.50V18.50 M102.94 5.50V14.50 M110.55 7.00V13.00 M118.20 4.50V15.50 M125.81 2.50V17.50 M133.43 6.00V14.00 M141.07 7.50V12.50 M148.69 3.50V16.50 M156.30 8.00V12.00 M163.95 7.00V13.00 M171.56 5.50V14.50 M179.18 3.50V16.50 M186.82 6.00V14.00 M194.44 2.00V18.00 M202.05 4.50V15.50 M209.70 7.50V12.50 M217.31 3.00V17.00 M224.93 6.50V13.50 M232.57 8.00V12.00 M240.19 4.00V16.00 M247.80 1.50V18.50 M255.45 5.50V14.50 M263.06 7.00V13.00 M270.68 4.50V15.50 M278.32 2.50V17.50 M285.94 6.00V14.00 M293.55 7.50V12.50 M301.20 3.50V16.50 M308.81 8.00V12.00 M316.43 7.00V13.00 M324.07 5.50V14.50 M331.69 3.50V16.50 M339.30 6.00V14.00 M346.95 2.00V18.00 M354.56 4.50V15.50 M362.18 7.50V12.50 M369.82 3.00V17.00 M377.44 6.50V13.50 M385.05 8.00V12.00 M392.70 4.00V16.00 M400.31 1.50V18.50 M407.93 5.50V14.50 M415.57 7.00V13.00 M423.19 4.50V15.50 M430.80 2.50V17.50 M438.45 6.00V14.00 M446.06 7.50V12.50 M453.68 3.50V16.50 M461.32 8.00V12.00 M468.94 7.00V13.00 M476.55 5.50V14.50 M484.20 3.50V16.50 M491.81 6.00V14.00 M499.43 2.00V18.00 M507.07 4.50V15.50 M514.69 7.50V12.50 M522.30 3.00V17.00 M529.95 6.50V13.50 M537.56 8.00V12.00 M545.18 4.00V16.00";

/**
 * Полоса записи голоса в поле ввода. Распознанный текст попадает в поле,
 * отправляет сообщение сам пользователь.
 */
export function VoiceRecorder({
  onCancel,
  onDone,
  initialSeconds = 0,
}: {
  onCancel: () => void;
  onDone: () => void;
  initialSeconds?: number;
}) {
  const seconds = useElapsedSeconds(initialSeconds);

  return (
    <div
      role="status"
      aria-label={`Запись, ${formatTimer(seconds)}`}
      className="flex items-center gap-[var(--space-2)] px-[var(--space-2)] py-[var(--space-3)]"
    >
      <IconButton
        label="Отмена"
        size="md"
        onClick={onCancel}
        className="[&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="close" size="md" />
      </IconButton>
      <span aria-hidden className="h-[var(--space-5)] min-w-0 flex-1 text-ink">
        <svg viewBox="0 0 549 20" className="block size-full">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            d={WAVE_PATH}
          />
        </svg>
      </span>
      <span className="text-[12px] leading-[1.35] text-subtle tabular-nums">
        {formatTimer(seconds)}
      </span>
      <IconButton
        label="Готово"
        size="md"
        onClick={onDone}
        className="text-ink [&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="check" size="md" />
      </IconButton>
      <button
        type="button"
        aria-label="Отправить"
        onClick={onDone}
        className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
      >
        <Icon name="send" size="md" />
      </button>
    </div>
  );
}

function useElapsedSeconds(initialSeconds: number): number {
  const [seconds, setSeconds] = useState(initialSeconds);
  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  return seconds;
}
