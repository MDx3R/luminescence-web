import type { ReactNode } from "react";

type InspectorHeadingProps = {
  title: string;
  subtitle: string;
  avatar?: ReactNode;
  actions?: ReactNode;
};

/** Заголовок правой панели: имя сущности и её тип моноширинным шрифтом. */
function InspectorHeading({
  title,
  subtitle,
  avatar,
  actions,
}: InspectorHeadingProps) {
  return (
    <div className="flex items-center gap-[var(--space-2-5)]">
      {avatar}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-ui-title font-semibold">{title}</h3>
        <p className="truncate font-mono text-ui-meta text-subtle">
          {subtitle}
        </p>
      </div>
      {actions}
    </div>
  );
}

export { InspectorHeading, type InspectorHeadingProps };
