"use client";

import { useEffect, useEffectEvent } from "react";

/**
 * Ctrl + S сохраняет открытую сущность вместо страницы. Клавиша
 * определяется по коду, поэтому сочетание работает в любой раскладке.
 */
export function useSaveShortcut(save: () => void): void {
  const onSave = useEffectEvent(save);
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.code === "KeyS") {
        event.preventDefault();
        onSave();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
