"use client";

import Link from "next/link";

import { Icon } from "@/components/icon";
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
    <header className="border-border flex h-11 shrink-0 items-center gap-0.5 border-b px-2">
      <Menu>
        <MenuTrigger className="flex h-[30px] min-w-0 flex-1 cursor-pointer items-center gap-[7px] rounded-md px-2 text-left hover:bg-hover data-popup-open:bg-hover">
          <Icon name="chat" size="md" className="shrink-0" />
          <span
            className={cn(
              "text-body truncate font-semibold",
              !title && "text-subtle-foreground"
            )}
          >
            {title ?? "Новый чат"}
          </span>
          <Icon
            name="chevron-down"
            size="sm"
            className="text-muted-foreground shrink-0"
            aria-hidden
          />
        </MenuTrigger>
        <MenuContent
          sideOffset={4}
          aria-label={caption}
          className="w-[var(--anchor-width)] min-w-[300px] p-1"
        >
          <MenuCaption className="text-meta text-subtle-foreground py-1">
            {caption}
          </MenuCaption>
          <MenuItem onClick={() => selectChat(null)}>
            <Icon name="plus" size="md" className="text-muted-foreground" />
            Новый чат
          </MenuItem>
          <MenuSeparator className="mx-1 my-0.5" />
          <MenuRadioGroup
            value={chatId}
            onValueChange={(value: string) => selectChat(value)}
          >
            {chats.map((chat) => (
              <MenuRadioItem key={chat.id} value={chat.id}>
                <Icon
                  name="chat"
                  size="md"
                  className="text-muted-foreground shrink-0"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{chat.title}</span>
                  <span className="text-caption text-subtle-foreground truncate">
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
        <Icon name="maximize-2" size="md" />
      </IconButton>
      <IconButton
        label="Скрыть панель"
        tooltipAlign="end"
        onClick={togglePanel}
      >
        <Icon name="chevron-right" size="md" />
      </IconButton>
    </header>
  );
}
