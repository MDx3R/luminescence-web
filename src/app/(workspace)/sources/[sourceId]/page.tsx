import { notFound } from "next/navigation";

import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchSources } from "@/features/sources/api";

export async function generateStaticParams() {
  const sources = await fetchSources();
  return sources.map((source) => ({ sourceId: source.id }));
}

export default async function SourcePage({
  params,
}: PageProps<"/sources/[sourceId]">) {
  const { sourceId } = await params;
  const source = (await fetchSources()).find(
    (candidate) => candidate.id === sourceId
  );
  if (!source) notFound();
  return <ScreenPlaceholder title={source.name} />;
}
