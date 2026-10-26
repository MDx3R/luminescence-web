import { InspectorHeading } from "@/features/graph-editor/inspector/inspector-heading";
import type { SettingRow } from "@/features/graphs/model";
import { cn } from "@/lib/utils";

type SettingsInspectorProps = {
  title: string;
  subtitle: string;
  settings: SettingRow[];
  issue?: string;
};

/** Узлы, чьи настройки пока только читаются: Вход, Выход, инструменты. */
export function SettingsInspector({
  title,
  subtitle,
  settings,
  issue,
}: SettingsInspectorProps) {
  return (
    <div className="flex flex-col gap-3.5 p-4">
      <InspectorHeading title={title} subtitle={subtitle} />
      {issue && (
        <p role="alert" className="text-meta text-danger-foreground">
          {issue}
        </p>
      )}
      <dl className="flex flex-col gap-3.5">
        {settings.map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <dt className="text-label text-muted-foreground">{row.label}</dt>
            <dd
              className={cn(
                "rounded-md border border-input bg-surface px-[9px] py-[7px] text-ui whitespace-pre-line",
                row.monospace && "font-mono"
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
