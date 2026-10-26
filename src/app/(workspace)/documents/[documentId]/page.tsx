import { notFound } from "next/navigation";

import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchFolderTree } from "@/features/folders/api";
import { listDocuments } from "@/features/folders/tree";

export async function generateStaticParams() {
  const tree = await fetchFolderTree();
  return listDocuments(tree).map((document) => ({ documentId: document.id }));
}

export default async function DocumentPage({
  params,
}: PageProps<"/documents/[documentId]">) {
  const { documentId } = await params;
  const document = listDocuments(await fetchFolderTree()).find(
    (candidate) => candidate.id === documentId
  );
  if (!document) notFound();
  return <ScreenPlaceholder title={document.name} />;
}
