import { useId, type ReactNode, type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

function Stroke({
  size = 16,
  strokeWidth = 1.75,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

/** «Все»: четыре скруглённых квадрата, тот же прямоугольник, что у знака библиотеки. */
export function FilterAllIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={1.75} {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </Stroke>
  );
}

/** «Созданы мной»: одна фигура из знака «Мои агенты». */
export function FilterOwnIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={1.75} {...props}>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M3 19.5a6 6 0 0 1 12 0" />
    </Stroke>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Stroke size={18} strokeWidth={1.75} {...props}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4-4" />
    </Stroke>
  );
}

/** Стрелка назад в поле поиска коллекции. */
export function ArrowLeftIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={2.25} {...props}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Stroke>
  );
}

/** Стрелка между старым и новым значением в окне обновления. */
export function ArrowRightIcon(props: IconProps) {
  return (
    <Stroke size={12} strokeWidth={2.6} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Stroke>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Stroke size={18} strokeWidth={1.75} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Stroke>
  );
}

export function PlusSmallIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Stroke>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Stroke size={12} strokeWidth={2.6} {...props}>
      <path d="m6 9 6 6 6-6" />
    </Stroke>
  );
}

export function ChevronDownTightIcon(props: IconProps) {
  return (
    <Stroke size={10} strokeWidth={3} {...props}>
      <path d="m6 9 6 6 6-6" />
    </Stroke>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Stroke size={12} strokeWidth={2.6} {...props}>
      <path d="m9 6 6 6-6 6" />
    </Stroke>
  );
}

export function PanelIcon(props: IconProps) {
  return (
    <Stroke size={18} strokeWidth={1.75} {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </Stroke>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="m5 12 4.5 4.5L19 7" />
    </Stroke>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z" />
    </Stroke>
  );
}

export function RenameIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M12 20h8" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </Stroke>
  );
}

export function TagIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="M3.5 12.1V5a1.5 1.5 0 0 1 1.5-1.5h7.1a1.5 1.5 0 0 1 1 .4l7.5 7.5a1.5 1.5 0 0 1 0 2.1l-7.1 7.1a1.5 1.5 0 0 1-2.1 0l-7.5-7.5a1.5 1.5 0 0 1-.4-1z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </Stroke>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20 4.5v4h-4" />
    </Stroke>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1} {...props}>
      <circle cx="12" cy="12" r="11" />
      <path
        d="M14.2 2.7Q13.9 10.7 20.2 12.9Q13.4 13.7 8.9 20.1Q10.2 12.8 5.4 9.8Q11.0 9.6 14.2 2.7Z"
        strokeWidth={1.6}
      />
      <circle cx="12.3" cy="11.8" r="3.2" />
    </Stroke>
  );
}

/** Залитая искра «Улучшить» и Auto: градиент круга, звезда и точка `#5B5BD6`. */
export function FilledSparkleIcon(props: IconProps) {
  const gradientId = useId().replace(/:/g, "");
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="none"
      aria-hidden
      {...props}
    >
      <defs>
        <radialGradient id={gradientId}>
          <stop offset="0" stopColor="#8F8FEA" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5B5BD6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
      <path
        d="M14.2 2.7Q13.9 10.7 20.2 12.9Q13.4 13.7 8.9 20.1Q10.2 12.8 5.4 9.8Q11.0 9.6 14.2 2.7Z"
        fill="#5B5BD6"
        stroke="#5B5BD6"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12.3" cy="11.8" r="3.2" fill="#5B5BD6" />
    </svg>
  );
}

/** Документ слева у строки «Инструкция» в окне публикации. */
export function PublishDocIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M7 3.5h7.5L19 8v12.5H7z" />
      <path d="M14 3.5V8h5M10 12h6M10 15.5h6" />
    </Stroke>
  );
}

/** Ползунки слева у строки «Модель и права» в окне публикации. */
export function PublishSlidersIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M5 7h9M18 7h1M5 17h3M12 17h7" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </Stroke>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3.5 4.5v4h4" />
      <path d="M12 8v4l2.8 1.8" />
    </Stroke>
  );
}

export function SaveIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <path d="M6 4h9.5L19 7.5V18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 1-2z" />
      <path d="M9 4v4h6" />
      <path d="M9 20v-5h6v5" />
    </Stroke>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </Stroke>
  );
}

/** Глобус у опубликованного агента в списке. */
export function StatusGlobeIcon(props: IconProps) {
  return (
    <Stroke size={12} strokeWidth={2.6} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z" />
    </Stroke>
  );
}

export function DotsIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <circle cx="5.5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="18.5" cy="12" r="1" />
    </Stroke>
  );
}

export function RowDotsIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1} {...props}>
      <circle cx="6" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18" cy="12" r="1.6" />
    </Stroke>
  );
}

export function ChatPlusIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
      <path d="M12 7.8v6.4M8.8 11h6.4" />
    </Stroke>
  );
}

export function CopyRowIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <rect x="8" y="8" width="12" height="12" rx="2.5" />
      <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
    </Stroke>
  );
}

export function CopyMenuIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
      <path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2" />
    </Stroke>
  );
}

export function BookSaveIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z" />
      <path d="M12 6.5v14" />
    </Stroke>
  );
}

export function PersonSaveIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <circle cx="12" cy="10" r="2.8" />
      <path d="M7.5 17.5a5 5 0 0 1 9 0" />
    </Stroke>
  );
}

export function TrashRowIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M4 7h16" />
      <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M6 7l.8 11.2A2 2 0 0 0 8.8 20h6.4a2 2 0 0 0 2-1.8L18 7" />
    </Stroke>
  );
}

export function TrashMenuIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M4.5 7h15" />
      <path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" />
      <path d="M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7" />
    </Stroke>
  );
}

export function RightsSearchIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M11 5a6 6 0 1 0 0 12a6 6 0 1 0 0-12z M20 20l-4-4" />
    </Stroke>
  );
}

export function RightsGlobeIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9s1.1-6.5 3.5-9z" />
    </Stroke>
  );
}

export function RightsPenIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4" />
    </Stroke>
  );
}

export function RightsFileIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z M14 3v5h5 M12 11.5v6 M9 14.5h6" />
    </Stroke>
  );
}

export function RightsTrashIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <path d="M4 7h16 M9 7V4.5h6V7 M6.5 7l1 13h9l1-13" />
    </Stroke>
  );
}

/** Замок у того, что в публикацию не уходит. */
export function StayLockIcon(props: IconProps) {
  return (
    <Stroke size={16} strokeWidth={1.95} {...props}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Stroke>
  );
}

/** Замок на строке «Документы папки»: её нельзя снять. */
export function KnowledgeLockIcon(props: IconProps) {
  return (
    <Stroke size={14} strokeWidth={2.25} {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </Stroke>
  );
}

/** Число включённых прав на карточке публикации. */
export function WrenchIcon(props: IconProps) {
  return (
    <Stroke size={12} strokeWidth={2.6} {...props}>
      <path d="M14.5 5.5a4.5 4.5 0 0 0 4.9 6l-7.9 7.9a2.1 2.1 0 0 1-3-3l7.9-7.9a4.5 4.5 0 0 0-1.9-3z" />
    </Stroke>
  );
}
