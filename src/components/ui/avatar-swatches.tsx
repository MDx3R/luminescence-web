"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { AVATAR_PALETTE, type AvatarColor } from "@/lib/avatar";
import { cn } from "@/lib/utils";

/** Выбор цвета аватара из палитры: круглые образцы, выбранный обведён. */
function AvatarSwatches({
  label,
  value,
  onValueChange,
  className,
}: {
  label: string;
  value: AvatarColor;
  onValueChange: (avatar: AvatarColor) => void;
  className?: string;
}) {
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
      className={cn("flex gap-2", className)}
    >
      {AVATAR_PALETTE.map(({ label: name, avatar }) => (
        <Radio.Root
          key={avatar.color}
          value={avatar.color}
          aria-label={name}
          className="size-[22px] cursor-pointer rounded-full data-checked:shadow-[0_0_0_2px_var(--color-surface),0_0_0_3.5px_var(--swatch)]"
          style={{ backgroundColor: avatar.color, "--swatch": avatar.color }}
        />
      ))}
    </RadioGroup>
  );
}

export { AvatarSwatches };
