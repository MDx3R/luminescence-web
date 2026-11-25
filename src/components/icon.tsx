"use client";

import {
  AlignLeft,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Asterisk,
  Bell,
  Book,
  Bookmark,
  Calendar,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleQuestionMark,
  CircleUser,
  CircleX,
  Clock,
  Cloud,
  Code,
  Compass,
  Copy,
  Database,
  Download,
  Ellipsis,
  EllipsisVertical,
  Eye,
  EyeOff,
  FlaskConical,
  Folder,
  FolderOpen,
  Funnel,
  Globe,
  GraduationCap,
  Hash,
  Heart,
  Image,
  Info,
  Languages,
  Layers,
  LayoutGrid,
  Library,
  Lightbulb,
  Link,
  List,
  LoaderCircle,
  Lock,
  Maximize2,
  MessageCircle,
  MessageCircleDashed,
  MessagesCircle,
  Mic,
  Minimize2,
  Music,
  PanelLeft,
  PanelRight,
  Paperclip,
  Pause,
  Pencil,
  PencilLine,
  Pin,
  PinOff,
  Plus,
  Quote,
  RefreshCw,
  Rocket,
  RotateCw,
  Route,
  Save,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  SquareUser,
  Star,
  Tag,
  Target,
  Trash2,
  TriangleAlert,
  Type,
  Undo2,
  Upload,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";

/** Имена файлов Icons без .svg. Чужое имя тип не принимает. */
export const iconNames = [
  "agents",
  "align-left",
  "arrow-down-up",
  "arrow-left",
  "arrow-right",
  "arrow-right-left",
  "arrow-up-down",
  "arrow-up-right",
  "asterisk",
  "bell",
  "book",
  "bookmark",
  "calendar",
  "chart-column",
  "chat",
  "chat-graph",
  "check",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "circle-alert",
  "circle-question-mark",
  "circle-user",
  "circle-x",
  "clock",
  "close",
  "cloud",
  "code",
  "comment",
  "compass",
  "compose",
  "copy",
  "database",
  "document",
  "download",
  "ellipsis",
  "ellipsis-vertical",
  "eye",
  "eye-off",
  "file-text",
  "flask-conical",
  "folder",
  "folder-open",
  "funnel",
  "globe",
  "graduation-cap",
  "hash",
  "heart",
  "image",
  "info",
  "languages",
  "layers",
  "layout-grid",
  "library",
  "lightbulb",
  "link",
  "list",
  "loader-circle",
  "lock",
  "logo-dot",
  "markdown",
  "maximize-2",
  "message-circle-dashed",
  "mic",
  "minimize-2",
  "music",
  "panel-left",
  "panel-right",
  "paperclip",
  "pause",
  "pencil",
  "pin",
  "pin-off",
  "plus",
  "presets",
  "quick-actions",
  "quote",
  "refresh-cw",
  "rocket",
  "rotate-cw",
  "route",
  "save",
  "scale",
  "search",
  "send",
  "settings",
  "shield-check",
  "sigma",
  "sliders-horizontal",
  "sources",
  "sparkles",
  "star",
  "tag",
  "target",
  "trash-2",
  "triangle-alert",
  "type",
  "undo-2",
  "upload",
] as const;

export type IconName = (typeof iconNames)[number];

export type IconSize = "lg" | "md" | "sm";

const iconBox = { lg: 18, md: 16, sm: 12 } as const;

const iconStroke = {
  lg: "var(--stroke-18)",
  md: "var(--stroke-16)",
  sm: "var(--stroke-12)",
} as const;

/**
 * Контур lucide-react 1.61 не совпадает с файлом набора.
 * Путь взят из файла, снимок системы в репозиторий не копируется.
 */
const setPaths = {
  document: [
    "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
    "M14 2v4a2 2 0 0 0 2 2h4",
  ],
  "file-text": [
    "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
    "M14 2v4a2 2 0 0 0 2 2h4",
    "M10 9H8",
    "M16 13H8",
    "M16 17H8",
  ],
  sources: [
    "M12 7v14",
    "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
  ],
} as const satisfies Partial<Record<IconName, readonly string[]>>;

/**
 * Файл набора, у которого в lucide-react другое имя экспорта.
 * close — это x, agents — users, send — стрелка вверх, не самолёт.
 */
const lucideByName: Record<
  Exclude<
    IconName,
    "logo-dot" | "markdown" | "quick-actions" | keyof typeof setPaths
  >,
  LucideIcon
> = {
  agents: Users,
  "align-left": AlignLeft,
  "arrow-down-up": ArrowDownUp,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "arrow-right-left": ArrowRightLeft,
  "arrow-up-down": ArrowUpDown,
  "arrow-up-right": ArrowUpRight,
  asterisk: Asterisk,
  bell: Bell,
  book: Book,
  bookmark: Bookmark,
  calendar: Calendar,
  "chart-column": ChartColumn,
  chat: MessageCircle,
  "chat-graph": MessagesCircle,
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "circle-alert": CircleAlert,
  "circle-question-mark": CircleQuestionMark,
  "circle-user": CircleUser,
  "circle-x": CircleX,
  clock: Clock,
  close: X,
  cloud: Cloud,
  code: Code,
  comment: MessageCircle,
  compass: Compass,
  compose: PencilLine,
  copy: Copy,
  database: Database,
  download: Download,
  ellipsis: Ellipsis,
  "ellipsis-vertical": EllipsisVertical,
  eye: Eye,
  "eye-off": EyeOff,
  "flask-conical": FlaskConical,
  folder: Folder,
  "folder-open": FolderOpen,
  funnel: Funnel,
  globe: Globe,
  "graduation-cap": GraduationCap,
  hash: Hash,
  heart: Heart,
  image: Image,
  info: Info,
  languages: Languages,
  layers: Layers,
  "layout-grid": LayoutGrid,
  library: Library,
  lightbulb: Lightbulb,
  link: Link,
  list: List,
  "loader-circle": LoaderCircle,
  lock: Lock,
  "maximize-2": Maximize2,
  "message-circle-dashed": MessageCircleDashed,
  mic: Mic,
  "minimize-2": Minimize2,
  music: Music,
  "panel-left": PanelLeft,
  "panel-right": PanelRight,
  paperclip: Paperclip,
  pause: Pause,
  pencil: Pencil,
  pin: Pin,
  "pin-off": PinOff,
  plus: Plus,
  presets: SquareUser,
  quote: Quote,
  "refresh-cw": RefreshCw,
  rocket: Rocket,
  "rotate-cw": RotateCw,
  route: Route,
  save: Save,
  scale: Scale,
  search: Search,
  send: ArrowUp,
  settings: Settings,
  "shield-check": ShieldCheck,
  sigma: Sigma,
  "sliders-horizontal": SlidersHorizontal,
  sparkles: Sparkles,
  star: Star,
  tag: Tag,
  target: Target,
  "trash-2": Trash2,
  "triangle-alert": TriangleAlert,
  type: Type,
  "undo-2": Undo2,
  upload: Upload,
};

type IconProps = {
  name: IconName;
  size: IconSize;
  /** Доступное имя. Без него знак декоративный. */
  label?: string;
  className?: string;
  /**
   * Вызовы помечают декоративный знак. Скрытие уже ставится, когда имени
   * нет, поэтому отдельное значение атрибут не переопределяет.
   */
  "aria-hidden"?: boolean;
};

function Icon({
  name,
  size,
  label,
  className,
  "aria-hidden": _ariaHidden,
}: IconProps) {
  const box = iconBox[size];
  const stroke = iconStroke[size];
  const labelled = label !== undefined && label !== "";
  const classNames = cn("inline-block shrink-0", className);
  const frame = { width: box, height: box };

  if (name === "quick-actions" || name === "logo-dot") {
    return (
      <FillIcon
        name={name}
        className={classNames}
        style={frame}
        label={labelled ? label : undefined}
      />
    );
  }

  if (name === "markdown") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? label : undefined}
        aria-hidden={labelled ? undefined : true}
        className={classNames}
        style={frame}
      >
        <rect x="2.5" y="5" width="19" height="14" rx="3" />
        <path d="M6 15V9l2.5 3L11 9v6" />
        <path d="M15.5 9v6" />
        <path d="m13.5 13 2 2 2-2" />
      </svg>
    );
  }

  if (name === "document" || name === "file-text" || name === "sources") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? label : undefined}
        aria-hidden={labelled ? undefined : true}
        className={classNames}
        style={frame}
      >
        {setPaths[name].map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  }

  const Glyph = lucideByName[name];
  return (
    <Glyph
      size={box}
      // Тип lucide ждёт число, а линия — токен без единиц в атрибуте.
      strokeWidth={stroke as unknown as number}
      color="currentColor"
      absoluteStrokeWidth={false}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? label : undefined}
      aria-hidden={labelled ? undefined : true}
      className={classNames}
      style={frame}
    />
  );
}

/**
 * Клякса Auto и логотип-точка. В файле это заливка, не обводка currentColor.
 */
function FillIcon({
  name,
  className,
  style,
  label,
}: {
  name: "logo-dot" | "quick-actions";
  className?: string;
  style: { width: number; height: number };
  label?: string;
}) {
  const gradientId = `icon${useId().replaceAll(":", "")}`;
  const labelled = label !== undefined;
  return (
    <svg
      viewBox="0 0 24 24"
      role={labelled ? "img" : undefined}
      aria-label={label}
      aria-hidden={labelled ? undefined : true}
      className={className}
      style={style}
    >
      {name === "logo-dot" ? (
        <LogoDot gradientId={gradientId} />
      ) : (
        <QuickActions gradientId={gradientId} />
      )}
    </svg>
  );
}

function LogoDot({ gradientId }: { gradientId: string }) {
  return (
    <>
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
          <stop offset="0.45" stopColor="var(--accent)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
      <circle cx="12" cy="12" r="6" fill="var(--accent)" />
    </>
  );
}

function QuickActions({ gradientId }: { gradientId: string }) {
  return (
    <>
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--accent-glow)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${gradientId})`} />
      <path
        d="M14.2 2.7Q13.9 10.7 20.2 12.9Q13.4 13.7 8.9 20.1Q10.2 12.8 5.4 9.8Q11.0 9.6 14.2 2.7Z"
        fill="var(--accent)"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12.3" cy="11.8" r="3.2" fill="var(--accent)" />
    </>
  );
}

export { Icon };
