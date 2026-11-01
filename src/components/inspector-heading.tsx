import type { ReactNode } from "react";

type InspectorHeadingProps = {
  title: string;
  subtitle: string;
  avatar?: ReactNode;
  actions?: ReactNode;
};

/** Заголовок правой панели: имя сущности и её тип моноширинным шрифтом. */
export function InspectorHeading({
  title,
  subtitle,
  avatar,
  actions,
}: InspectorHeadingProps) {
  return (
    <div className="flex items-center gap-2.5">
      {avatar}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-heading font-semibold">{title}</h3>
        <p className="truncate font-mono text-caption text-subtle-foreground">
          {subtitle}
        </p>
      </div>
      {actions}
    </div>
  );
}
