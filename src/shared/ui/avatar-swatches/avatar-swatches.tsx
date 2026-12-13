"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { AVATAR_PALETTE, type AvatarColor } from "@/shared/lib/avatar";
import { cn } from "@/shared/lib/utils";

export interface AvatarSwatchesProps {
  label: string;
  value: AvatarColor;
  onValueChange: (avatar: AvatarColor) => void;
  className?: string;
}

/** Выбор цвета аватара из палитры: круглые образцы, выбранный обведён. */
export function AvatarSwatches({
  label,
  value,
  onValueChange,
  className,
}: AvatarSwatchesProps) {
  return (
    <RadioGroup<string>
      aria-label={label}
      value={value.color}
      onValueChange={(color) => {
        const swatch = AVATAR_PALETTE.find(
          (candidate) => candidate.avatar.color === color
        );
        if (swatch) onValueChange(swatch.avatar);
      }}
      className={cn("flex gap-[var(--space-2)]", className)}
    >
      {AVATAR_PALETTE.map(({ label: name, avatar }) => (
        <Radio.Root
          key={avatar.color}
          value={avatar.color}
          aria-label={name}
          className="size-[22px] cursor-pointer rounded-pill data-checked:shadow-[0_0_0_2px_var(--color-surface),0_0_0_3.5px_var(--swatch)]"
          style={{
            backgroundColor: avatar.color,
            "--swatch": avatar.color,
          }}
        />
      ))}
    </RadioGroup>
  );
}
