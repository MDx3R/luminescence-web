import type { ReactNode, SVGProps } from "react";

import type { StepVisual } from "@/features/chats/answer";

type GlyphProps = SVGProps<SVGSVGElement> & { children: ReactNode };

function Glyph({ strokeWidth = 2.25, children, ...props }: GlyphProps) {
  return (
    <svg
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

function RouteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path d="M5 6h3.5a3 3 0 0 1 3 3v6a3 3 0 0 0 3 3H19" />
      <path d="M11.5 12H19" />
      <path d="m16 9 3 3-3 3" />
    </Glyph>
  );
}

function ThinkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
    </Glyph>
  );
}

export function SourceBookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path d="M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z" />
      <path d="M12 6.5v14" />
    </Glyph>
  );
}

function WebIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.3 2.3 3.4 5.2 3.4 8.5s-1.1 6.2-3.4 8.5c-2.3-2.3-3.4-5.2-3.4-8.5s1.1-6.2 3.4-8.5z" />
    </Glyph>
  );
}

function PageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19" />
    </Glyph>
  );
}

function AnswerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Glyph {...props}>
      <path d="M5 7h14" />
      <path d="M5 12h14" />
      <path d="M5 17h9" />
    </Glyph>
  );
}

type StepStyle = {
  icon: (props: SVGProps<SVGSVGElement>) => ReactNode;
  /** Цвет значка на круге. */
  text: string;
  /** Подложка круга. */
  tile: string;
};

/** Тона шагов из токенов: рассуждение фиолетовое, источники синие, ответ зелёный. */
export const STEP_STYLE: Record<StepVisual, StepStyle> = {
  route: {
    icon: RouteIcon,
    text: "text-muted-foreground",
    tile: "bg-separator",
  },
  reasoning: {
    icon: ThinkIcon,
    text: "text-link",
    tile: "bg-accent-tint",
  },
  sources: {
    icon: SourceBookIcon,
    text: "text-label-blue",
    tile: "bg-label-blue-soft",
  },
  web: {
    icon: WebIcon,
    text: "text-info",
    tile: "bg-info-tint",
  },
  page: {
    icon: PageIcon,
    text: "text-info",
    tile: "bg-info-tint",
  },
  answer: {
    icon: AnswerIcon,
    text: "text-success",
    tile: "bg-success-soft",
  },
};
