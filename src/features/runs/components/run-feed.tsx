"use client";

import { useEffect, useRef } from "react";

import { FollowUps } from "@/features/chats/components/follow-ups";
import { anchorElementId, eventAnchor } from "@/features/runs/anchors";
import {
  HiltCard,
  QuestionCard,
} from "@/features/runs/components/decision-cards";
import {
  FeedNotice,
  OrchestratorLine,
  OrchestratorMessage,
  RunUserMessage,
} from "@/features/runs/components/feed-messages";
import { ConfirmMessage, PlanCard } from "@/features/runs/components/plan-card";
import { ParallelStage, StepCard } from "@/features/runs/components/step-card";
import type { FeedEvent } from "@/features/runs/model";
import { useRunStore } from "@/features/runs/store/run-store-context";

/** Сколько держится подсветка места, к которому перешли. */
const HIGHLIGHT_MS = 1700;

/**
 * Лента чата запуска. Новое событие прокручивает её вниз; переход с карты
 * или из списка агентов — к своему месту с подсветкой.
 */
export function RunFeed() {
  const feed = useRunStore((state) => state.run.feed);
  const focus = useRunStore((state) => state.focus);
  const clearFocus = useRunStore((state) => state.clearFocus);
  const endRef = useRef<HTMLDivElement>(null);
  const seenLength = useRef(feed.length);

  // Открытый чат начинается с начала ленты; вниз ведут только новые события.
  useEffect(() => {
    if (feed.length <= seenLength.current) return;
    seenLength.current = feed.length;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [feed.length]);

  useEffect(() => {
    if (!focus) return;
    document
      .getElementById(anchorElementId(focus.anchor))
      ?.scrollIntoView({ block: "center" });
    const timer = setTimeout(() => clearFocus(focus.nonce), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [focus, clearFocus]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-[788px] flex-col gap-4 px-6 pt-6 pb-5">
        {feed.map((event, index) => (
          <FeedItem
            key={event.id}
            event={event}
            last={index === feed.length - 1}
          />
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}

function FeedItem({ event, last }: { event: FeedEvent; last: boolean }) {
  const sendMessage = useRunStore((state) => state.sendMessage);
  const id = anchorElementId(eventAnchor(event.id));

  switch (event.kind) {
    case "user":
      return <RunUserMessage id={id} event={event} />;
    case "orchestrator":
      return (
        <OrchestratorMessage
          id={id}
          text={event.text}
          at={event.at}
          files={event.files}
          totals={event.totals}
        />
      );
    case "line":
      return <OrchestratorLine id={id} text={event.text} />;
    case "notice":
      return <FeedNotice id={id} text={event.text} />;
    case "steps":
      return event.stepIds.length > 1 ? (
        <ParallelStage id={id} stepIds={event.stepIds} />
      ) : (
        <StepCard stepId={event.stepIds[0]!} />
      );
    case "hilt":
      return <HiltCard eventId={event.id} visitId={event.visitId} />;
    case "question":
      return <QuestionCard eventId={event.id} stepId={event.stepId} />;
    case "plan":
      return <PlanCard eventId={event.id} planId={event.planId} />;
    case "confirm":
      return <ConfirmMessage eventId={event.id} confirmId={event.confirmId} />;
    case "follow-ups":
      // Продолжения уместны, только пока после них ничего не произошло.
      return last ? (
        <div id={id} className="-mt-1.5 ml-[30px]">
          <FollowUps questions={event.questions} onAsk={sendMessage} />
        </div>
      ) : null;
  }
}
