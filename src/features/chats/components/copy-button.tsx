"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";

/** Сколько держится отметка «Скопировано». */
const COPIED_MS = 1500;

/** Копирует ответ и коротко показывает, получилось ли. */
export function CopyButton({
  text,
  size = "action",
}: {
  text: string;
  size?: "action" | "sm";
}) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <IconButton
      size={size}
      label={
        result === "copied"
          ? "Скопировано"
          : result === "failed"
            ? "Не удалось скопировать"
            : "Копировать"
      }
      onClick={() => void copy()}
    >
      {result === "copied" ? (
        <Icon name="check" size="md" className="text-success" />
      ) : (
        <Icon name="copy" size="md" />
      )}
    </IconButton>
  );
}
