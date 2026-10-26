import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchFolderTree } from "@/features/folders/api";
import { listDocuments } from "@/features/folders/tree";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listDocuments(tree).map((document) => ({ documentId: document.id }));
}

export default function DocumentPage() {
  return <ScreenPlaceholder title="Документ" />;
}
