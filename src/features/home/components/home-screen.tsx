"use client";

import { useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HomeComposer } from "@/features/home/components/home-composer";
import {
  HomeCloseIcon,
  HomeSparkIcon,
} from "@/features/home/components/home-icons";
import { RecentList, WaitingList } from "@/features/home/components/home-lists";
import {
  hideWait,
  homeFrameGreeting,
  openedNotice,
  visibleHomeWaits,
} from "@/features/home/frame";
import {
  HOME_NEWS,
  HOME_RECENT,
  HOME_RELEASE_NOTICE,
  type HomeRecentRow,
  type HomeWaitRow,
} from "@/features/home/model";
import { dismissHomeNews, isHomeNewsDismissed } from "@/features/home/news";
import { DEMO_ACCOUNT } from "@/mocks/account";
import { useToastStore } from "@/stores/toast";

/** Главная: приветствие, новое сообщение, что ждёт и немного недавнего. */
export function HomeScreen() {
  const showToast = useToastStore((state) => state.showToast);
  const [newsVisible, setNewsVisible] = useState(() => !isHomeNewsDismissed());
  const [hiddenWaits, setHiddenWaits] = useState<readonly string[]>([]);
  const waiting = visibleHomeWaits(hiddenWaits);

  function openRow(item: HomeWaitRow | HomeRecentRow) {
    if ("tone" in item) {
      setHiddenWaits((hidden) => hideWait(hidden, item.id));
    }
    showToast(openedNotice(item.title), undefined, "bottom");
  }

  return (
    <div className="h-full overflow-y-auto bg-background text-base text-foreground">
      {/* 196px и 720px на артборде есть, токена у оптического центра и колонки нет. */}
      <div className="mx-auto w-[720px] pt-[196px] pb-12">
        {newsVisible && (
          <NewsBanner
            onRead={() => showToast(HOME_RELEASE_NOTICE, undefined, "bottom")}
            onHide={() => {
              dismissHomeNews();
              setNewsVisible(false);
            }}
          />
        )}
        <h1 className="mb-5 text-center text-doc-title">
          {homeFrameGreeting(DEMO_ACCOUNT.name)}
        </h1>
        <HomeComposer />
        {waiting.length > 0 && <WaitingList items={waiting} onOpen={openRow} />}
        <RecentList items={HOME_RECENT} onOpen={openRow} />
      </div>
    </div>
  );
}

function NewsBanner({
  onRead,
  onHide,
}: {
  onRead: () => void;
  onHide: () => void;
}) {
  return (
    <div className="mb-[18px] flex justify-center">
      <span className="inline-flex h-[26px] max-w-full items-center gap-1.5 rounded-full bg-separator pr-1 pl-2.5 text-ui-meta text-muted-foreground">
        <button
          type="button"
          onClick={onRead}
          className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-[inherit] text-inherit"
        >
          <HomeSparkIcon className="size-[var(--icon-md)] shrink-0" />
          <span className="truncate">{HOME_NEWS}</span>
        </button>
        <Tooltip>
          <TooltipTrigger
            type="button"
            delay={0}
            aria-label="Скрыть"
            onClick={onHide}
            className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-hover hover:text-foreground"
          >
            <HomeCloseIcon className="size-[var(--icon-sm)]" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Скрыть</TooltipContent>
        </Tooltip>
      </span>
    </div>
  );
}
