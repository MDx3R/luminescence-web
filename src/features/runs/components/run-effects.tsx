"use client";

import { useEffect } from "react";

import { useUpdateChat } from "@/features/folders/api";
import { findStep } from "@/features/runs/context";
import { runChatStatus } from "@/features/runs/status";
import {
  useRunStore,
  useRunView,
} from "@/features/runs/store/run-store-context";
import { getNow } from "@/lib/clock";

/** Сколько видно уведомление. */
const TOAST_MS = 2600;

/**
 * Демо-время: работающие шаги заканчиваются сами. Пауза и остановка
 * снимают таймеры; после них шаг идёт заново всю свою длительность.
 */
export function RunScheduler() {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  if (run.paused || run.stopped) return null;

  return Object.entries(run.steps).map(([stepId, step]) => {
    const duration = findStep(context, stepId).demoDurationMs;
    if (step.status !== "running" || duration === undefined) return null;
    // Ответ на вопрос агента запускает вторую половину шага.
    const phase = step.answer === undefined ? "ask" : "answered";
    return (
      <StepTimer key={`${stepId}:${phase}`} stepId={stepId} delay={duration} />
    );
  });
}

function StepTimer({ stepId, delay }: { stepId: string; delay: number }) {
  const completeStep = useRunStore((state) => state.completeStep);

  useEffect(() => {
    const timer = setTimeout(() => completeStep(stepId), delay);
    return () => clearTimeout(timer);
  }, [stepId, delay, completeStep]);

  return null;
}

/**
 * Чат в дереве папок следует за запуском: статус — за агентами, давность —
 * за событиями, которые случились, пока чат открыт.
 */
export function RunTreeSync() {
  const chat = useRunStore((state) => state.context.chat);
  const feedLength = useRunStore((state) => state.run.feed.length);
  const status = useRunView(runChatStatus);
  const updateChat = useUpdateChat(chat.chatId);
  const kind = status?.status;
  const reason = status?.reason;
  const initialLength = chat.state.feed.length;

  useEffect(() => {
    updateChat({ status: kind, statusReason: reason });
  }, [kind, reason, updateChat]);

  useEffect(() => {
    if (feedLength > initialLength) updateChat({ lastActivityAt: getNow() });
  }, [feedLength, initialLength, updateChat]);

  return null;
}

/** Короткое уведомление сверху: пауза, ответ оркестратора поверх истории. */
export function RunToast() {
  const toast = useRunStore((state) => state.toast);
  const dismissToast = useRunStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismissToast(toast.id), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div role="status" aria-live="polite">
      {toast && (
        <p className="fixed top-14 left-1/2 z-toast max-w-[640px] -translate-x-1/2 rounded-lg bg-foreground px-3.5 py-2 text-ui text-background shadow-dark">
          {toast.text}
        </p>
      )}
    </div>
  );
}
