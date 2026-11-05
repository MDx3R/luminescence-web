import type { ReactNode, SVGProps } from "react";

type MarkProps = SVGProps<SVGSVGElement> & {
  size: number;
  children: ReactNode;
};

/** Контур макета: без класса lucide, поэтому толщина не сбрасывается до 1.75. */
function Mark({ size, strokeWidth, children, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
      width={size}
      height={size}
      strokeWidth={strokeWidth}
    >
      {children}
    </svg>
  );
}

/** Голова 3.5 и плечи радиусом 7. */
export function ProfileUserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={16} strokeWidth={1.95} {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5a7 7 0 0 1 14 0" />
    </Mark>
  );
}

/** Одна четырёхконечная искра, без плюса и кружка. */
export function ProfileSparkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={16} strokeWidth={1.95} {...props}>
      <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" />
    </Mark>
  );
}

/** Дверь справа и стрелка влево. */
export function ProfileLogoutIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={16} strokeWidth={1.95} {...props}>
      <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h9" />
    </Mark>
  );
}

export function ProfileBackIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={16} strokeWidth={1.95} {...props}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Mark>
  );
}

export function ProfileCloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={16} strokeWidth={1.95} {...props}>
      <path d="M7 7l10 10M17 7 7 17" />
    </Mark>
  );
}

export function ProfileCameraIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={14} strokeWidth={2.25} {...props}>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.3-2h6l1.3 2h1.2A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
      <circle cx="12" cy="12.5" r="3.2" />
    </Mark>
  );
}

/** Правка угла, не карандаш Lucide. */
export function ProfilePencilIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Mark size={14} strokeWidth={2.25} {...props}>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z" />
    </Mark>
  );
}

type SizedMarkProps = SVGProps<SVGSVGElement> & { size?: number };

/** Галочка макета: m5 12 4.5 4.5L19 7. Размер и толщина задаёт место. */
export function ProfileCheckIcon({
  size = 14,
  strokeWidth = 2.25,
  ...props
}: SizedMarkProps) {
  return (
    <Mark size={size} strokeWidth={strokeWidth} {...props}>
      <path d="m5 12 4.5 4.5L19 7" />
    </Mark>
  );
}

/** Стрелка вверх из лотка, не Lucide Upload. */
export function ProfileUploadIcon({
  size = 18,
  strokeWidth = 1.75,
  ...props
}: SizedMarkProps) {
  return (
    <Mark size={size} strokeWidth={strokeWidth} {...props}>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
    </Mark>
  );
}
