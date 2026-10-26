import { ScreenPlaceholder } from "@/components/screen-placeholder";
import { fetchSources } from "@/features/sources/api";

export async function generateStaticParams() {
  const sources = await fetchSources();
  return sources.map((source) => ({ sourceId: source.id }));
}

export default function SourcePage() {
  return <ScreenPlaceholder title="Источник" />;
}
