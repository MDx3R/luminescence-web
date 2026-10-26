import { Field } from "@/components/ui/field";
import { InspectorHeading } from "@/features/graph-editor/inspector/inspector-heading";
import type { HiltFlowNode } from "@/features/graph-editor/model/flow";
import { cn } from "@/lib/utils";

/** HILT: решение по маршрутам принимает только человек. */
export function HiltInspector({ node }: { node: HiltFlowNode }) {
  const { data } = node;

  return (
    <div className="flex flex-col gap-4 p-4">
      <InspectorHeading
        title={data.name}
        subtitle={`hilt · проверка человеком · этап ${data.stageId}`}
      />
      <Field label="Инструкция для человека">
        <p className="rounded-md border border-border-strong bg-background px-3 py-2.5 text-ui leading-relaxed">
          {data.instruction}
        </p>
      </Field>
      <Field label="Показывать">
        <p className="text-ui leading-normal">
          Всё, что агент передал на проверку: файлы, артефакты и его комментарий
        </p>
      </Field>
      <div className="flex flex-col">
        <span className="pb-1 text-label text-muted-foreground">
          Маршруты · подпись ребра = кнопка в чате
        </span>
        <ul>
          {data.routes.map((route) => (
            <li
              key={route.label}
              className="flex items-center gap-2.5 border-b border-separator py-2"
            >
              <span
                className={cn(
                  "rounded-[5px] border px-2 py-0.5 text-label whitespace-nowrap",
                  route.kind === "approve"
                    ? "border-approve-border text-approve-foreground"
                    : "border-rework-border text-rework-foreground"
                )}
              >
                {route.label}
              </span>
              <span className="min-w-0 flex-1 text-label text-muted-foreground">
                → {route.target}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
