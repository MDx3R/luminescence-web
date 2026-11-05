"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { folderQueries } from "@/features/folders/api";
import { homeQueries } from "@/features/home/api";
import { HomeComposer } from "@/features/home/components/home-composer";
import {
  HomeCloseIcon,
  HomeSparkIcon,
} from "@/features/home/components/home-icons";
import { RecentList, WaitingList } from "@/features/home/components/home-lists";
import { greeting, listRecent, listWaiting } from "@/features/home/feed";
import { HOME_NEWS } from "@/features/home/model";
import { dismissHomeNews, isHomeNewsDismissed } from "@/features/home/news";
import { getNow } from "@/lib/clock";
import { DEMO_ACCOUNT } from "@/mocks/account";
import { HOME_RUN_GRAPHS } from "@/mocks/home-runs";

/** Главная: приветствие, новое сообщение, что ждёт и немного недавнего. */
export function HomeScreen() {
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const { data: runs } = useSuspenseQuery(homeQueries.runs());
  const [newsVisible, setNewsVisible] = useState(() => !isHomeNewsDismissed());
  const now = getNow();
  const waiting = listWaiting(tree, runs, HOME_RUN_GRAPHS);
  const recent = listRecent(tree, runs, HOME_RUN_GRAPHS, now);

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="mx-auto w-full max-w-[calc(720px+2rem)] px-4 pt-[196px] pb-12">
        {newsVisible && (
          <NewsBanner
            onHide={() => {
              dismissHomeNews();
              setNewsVisible(false);
            }}
          />
        )}
        <h1 className="mb-5 text-center text-[26px] font-semibold tracking-[-0.015em]">
          {greeting(now, DEMO_ACCOUNT.name)}
        </h1>
        <HomeComposer />
        {waiting.length > 0 && <WaitingList items={waiting} />}
        {recent.length > 0 && <RecentList items={recent} />}
      </div>
    </div>
  );
}

function NewsBanner({ onHide }: { onHide: () => void }) {
  return (
    <div className="mb-[18px] flex justify-center">
      <span className="inline-flex h-[26px] max-w-full items-center gap-1.5 rounded-full bg-separator pr-1 pl-2.5 text-label text-muted-foreground">
        <HomeSparkIcon className="size-3.5 shrink-0" />
        <span className="min-w-0 truncate">{HOME_NEWS}</span>
        <IconButton
          size="xs"
          label="Скрыть"
          tooltipSide="bottom"
          onClick={onHide}
          className="size-5 rounded-full [&_svg]:size-3"
        >
          <HomeCloseIcon />
        </IconButton>
      </span>
    </div>
  );
}
