import type { SVGProps } from "react";

/**
 * Иконки из макета, которых нет в lucide в нужном начертании.
 * Общие глифы (стрелки, плюс, поиск, корзина) берутся из lucide-react.
 */
type IconProps = SVGProps<SVGSVGElement>;

function Icon({ strokeWidth = 1.7, children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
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

/** Граф: «Мои агенты». */
export function GraphIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="9.5" width="5" height="5" rx="1.2" />
      <rect x="16.5" y="3.5" width="5" height="5" rx="1.2" />
      <rect x="16.5" y="15.5" width="5" height="5" rx="1.2" />
      <path d="M7.5 12h4M11.5 12V6h5M11.5 12v6h5" />
    </Icon>
  );
}

/** Карточка пресета ассистента. */
export function PresetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="9" cy="11" r="2.4" />
      <path d="M5.6 16.5c.6-1.6 1.9-2.5 3.4-2.5s2.8.9 3.4 2.5M15 9.5h3M15 13h3" />
    </Icon>
  );
}

export function NewPresetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="4.5" width="14" height="15" rx="2" />
      <circle cx="9" cy="11" r="2.4" />
      <path d="M5.6 16.5c.6-1.6 1.9-2.5 3.4-2.5s2.8.9 3.4 2.5M20 7v6M17 10h6" />
    </Icon>
  );
}

/** Библиотека агентов и пресетов. */
export function LibraryIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <path d="M17 14v6M14 17h6" />
    </Icon>
  );
}

/** Источники: раскрытая книга. */
export function SourcesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
    </Icon>
  );
}

/** Компоненты графа. */
export function PaletteIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </Icon>
  );
}

export function NewAgentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="15" cy="12" r="2.5" />
      <path d="M8.3 7.2 12.7 10.8M8.3 16.8l4.4-3.6M19 4v5M16.5 6.5h5" />
    </Icon>
  );
}

export function NewChatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M12 8v5M9.5 10.5h5" />
    </Icon>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
    </Icon>
  );
}

/** Чат с оркестратором, начатый с графа. */
export function GraphChatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
      <circle cx="9" cy="10.5" r="1.4" />
      <circle cx="15" cy="10.5" r="1.4" />
      <path d="M10.4 10.5h3.2" />
    </Icon>
  );
}

export function DocumentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </Icon>
  );
}

export function FileIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
    </Icon>
  );
}

/** Источник, сохранённый из ответа в чате. */
export function SavedChatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8.5 9.5h7M8.5 12.5h4.5" />
    </Icon>
  );
}

/** Источник, сохранённый из документа папки. */
export function FolderDocumentIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M8 12h8M8 15h5" />
    </Icon>
  );
}

export function UploadSourceIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14 3H6v18h12V7z" />
      <path d="M14 3v4h4M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
    </Icon>
  );
}

/** Стопка слоёв: группа инструментов и область знаний источников. */
export function LayersIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M12 3 3 8l9 5 9-5z" />
      <path d="m3 13 9 5 9-5" />
    </Icon>
  );
}

export function FitViewIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Icon>
  );
}

export function AutoLayoutIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <rect x="3" y="9" width="5" height="6" rx="1" />
      <rect x="16" y="9" width="5" height="6" rx="1" />
      <path d="M8 12h8" />
    </Icon>
  );
}

export function StageFramesIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    </Icon>
  );
}

/** Свойства узла: ползунки. */
export function NodePropertiesIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </Icon>
  );
}

/** Чаты с этим графом: история. */
export function GraphChatsIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </Icon>
  );
}

export function SaveAsPresetIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M6 4h12v16l-6-4-6 4z" />
      <path d="M12 7.5v5M9.5 10h5" />
    </Icon>
  );
}

/** Карта запроса: ход ответа узлами. */
export function RequestMapIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="12" r="2" />
      <path d="M6 7v10M8 5.8l8.2 5M8 18.2l8.2-5" />
    </Icon>
  );
}

/** Режим Auto: модель подбирается под запрос. */
export function AutoModelIcon(props: IconProps) {
  return (
    <Icon fill="currentColor" stroke="none" {...props}>
      <path d="M12 2.5 13.9 9 20.5 11 13.9 13 12 19.5 10.1 13 3.5 11 10.1 9z" />
      <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
    </Icon>
  );
}

/** Сохранить ответ как источник: книга с плюсом. */
export function SaveAsSourceIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
      <path d="M13 4h5.5A1.5 1.5 0 0 1 20 5.5V11M17 14v6M14 17h6" />
    </Icon>
  );
}

/** Документ библиотеки в ссылках ответа. */
export function LibraryDocumentIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
    </Icon>
  );
}

/** Визуальный режим редактора: строки текста. */
export function VisualModeIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M5 6h14M5 11h10M5 16h14M5 21h8" />
    </Icon>
  );
}

/** Исходный Markdown: значок M↓. */
export function MarkdownIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M6 15V9l2.5 3L11 9v6M15.5 9v6M13.5 13l2 2 2-2" />
    </Icon>
  );
}

/** Спросить ассистента: четырёхлучевая звезда. */
export function AssistantSparkIcon(props: IconProps) {
  return (
    <Icon fill="currentColor" stroke="none" {...props}>
      <path d="M12 2.5 13.9 9 20.5 11 13.9 13 12 19.5 10.1 13 3.5 11 10.1 9z" />
    </Icon>
  );
}

/** Отправить фрагмент в чат: облачко со стрелкой. */
export function SendToChatIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="m11 8.5 3 2-3 2" />
    </Icon>
  );
}

/** Автодополнение: строки, последняя дописывается. */
export function AutocompleteIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7h10M4 12h6" />
      <path d="M4 17h4" strokeDasharray="1.5 2.5" />
      <path d="M15 11l5 3-5 3z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

/** Оркестратор: узел, который раздаёт работу агентам. */
export function OrchestratorIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="5" cy="6" r="1.6" />
      <circle cx="19" cy="6" r="1.6" />
      <circle cx="12" cy="20" r="1.6" />
      <path d="M6.4 7.2 10 10.4M17.6 7.2 14 10.4M12 14.5v4" />
    </Icon>
  );
}

/** Ход запуска: узлы графа столбиком. */
export function RunMapIcon(props: IconProps) {
  return (
    <Icon strokeWidth={1.8} {...props}>
      <circle cx="7" cy="5" r="2" />
      <circle cx="7" cy="12" r="2" />
      <circle cx="7" cy="19" r="2" />
      <path d="M7 7v3M7 14v3M12 5h7M12 12h7M12 19h5" />
    </Icon>
  );
}

/** Параллельный этап: работа расходится на несколько агентов. */
export function ParallelIcon(props: IconProps) {
  return (
    <Icon strokeWidth={2.2} {...props}>
      <path d="M4 12h5M9 12l5-6h6M9 12l5 6h6M9 12h11" />
    </Icon>
  );
}

/** Залитые знаки управления запуском: пауза, продолжить, остановить. */
export function PauseGlyph(props: IconProps) {
  return (
    <Icon fill="currentColor" stroke="none" {...props}>
      <rect x="5.5" y="4.5" width="4.5" height="15" rx="1" />
      <rect x="14" y="4.5" width="4.5" height="15" rx="1" />
    </Icon>
  );
}

export function PlayGlyph(props: IconProps) {
  return (
    <Icon fill="currentColor" stroke="none" {...props}>
      <path d="M7 4.5v15l12.5-7.5z" />
    </Icon>
  );
}

export function StopGlyph(props: IconProps) {
  return (
    <Icon fill="currentColor" stroke="none" {...props}>
      <rect x="5" y="5" width="14" height="14" rx="2.5" />
    </Icon>
  );
}
