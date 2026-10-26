import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchFolderTree } from "@/features/folders/api";
import { listChats } from "@/features/folders/tree";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listChats(tree).map((chat) => ({ chatId: chat.id }));
}

export default function ChatPage() {
  return <ScreenPlaceholder title="Чат" />;
}
