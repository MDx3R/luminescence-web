"use client";

import { ChevronDown, ChevronRight, Maximize2, Plus } from "lucide-react";
import Link from "next/link";

import { ChatIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuCaption,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import type { SideChatOption } from "@/features/documents/components/side-chat/model";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Шапка панели: какой чат открыт и переход к другому, новый чат,
 * чат на весь экран.
 */
export function ChatSwitcher({
  caption,
  chats,
  title,
  savedChatId,
}: {
  caption: string;
  /** Чаты списка, включая начатый в панели. */
  chats: SideChatOption[];
  /** Название открытого чата; без чата — «Новый чат». */
  title: string | null;
  /** Чат, который можно открыть на весь экран: начатый в панели ещё нельзя. */
  savedChatId: string | null;
}) {
  const chatId = useDocumentStore((state) => state.chatId);
  const selectChat = useDocumentStore((state) => state.selectChat);
  const togglePanel = useDocumentStore((state) => state.togglePanel);

  return (
    <header className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border px-2">
      <Menu>
        <MenuTrigger className="flex h-[30px] min-w-0 flex-1 cursor-pointer items-center gap-[7px] rounded-md px-2 text-left hover:bg-hover data-popup-open:bg-hover">
          <ChatIcon className="size-[15px] shrink-0" />
          <span
            className={cn(
              "truncate text-body font-semibold",
              !title && "text-subtle-foreground"
            )}
          >
            {title ?? "Новый чат"}
          </span>
          <ChevronDown
            aria-hidden
            className="size-3 shrink-0 text-muted-foreground"
          />
        </MenuTrigger>
        <MenuContent
          sideOffset={4}
          aria-label={caption}
          className="w-[var(--anchor-width)] min-w-[300px] p-1"
        >
          <MenuCaption className="py-1 text-meta text-subtle-foreground">
            {caption}
          </MenuCaption>
          <MenuItem onClick={() => selectChat(null)}>
            <Plus className="size-[15px] text-muted-foreground" />
            Новый чат
          </MenuItem>
          <MenuSeparator className="mx-1 my-0.5" />
          <MenuRadioGroup
            value={chatId}
            onValueChange={(value: string) => selectChat(value)}
          >
            {chats.map((chat) => (
              <MenuRadioItem key={chat.id} value={chat.id}>
                <ChatIcon className="size-[15px] shrink-0 text-muted-foreground" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{chat.title}</span>
                  <span className="truncate text-caption text-subtle-foreground">
                    {chat.meta}
                  </span>
                </span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <IconButton
        render={
          savedChatId ? <Link href={routes.chat(savedChatId)} /> : undefined
        }
        label="Открыть чат на весь экран"
        disabled={!savedChatId}
        className="[&_svg]:size-[15px]"
      >
        <Maximize2 />
      </IconButton>
      <IconButton
        label="Скрыть панель"
        tooltipAlign="end"
        onClick={togglePanel}
      >
        <ChevronRight />
      </IconButton>
    </header>
  );
}
