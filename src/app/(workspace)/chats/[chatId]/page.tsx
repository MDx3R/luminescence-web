import { notFound } from "next/navigation";

import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchFolderTree } from "@/features/folders/api";
import { listChats } from "@/features/folders/tree";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listChats(tree).map((chat) => ({ chatId: chat.id }));
}

export default async function ChatPage({
  params,
}: PageProps<"/chats/[chatId]">) {
  const { chatId } = await params;
  const chat = listChats(await fetchFolderTree()).find(
    (candidate) => candidate.id === chatId
  );
  if (!chat) notFound();
  return <ScreenPlaceholder title={chat.name} />;
}
