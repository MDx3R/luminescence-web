/** Цвет тега: группа по префиксу и два особых тега. */
export type TagTone = "blue" | "amber" | "purple" | "red";

export function tagTone(tag: string): TagTone {
  if (tag === "черновик") return "red";
  if (tag === "препринт") return "purple";
  if (tag.startsWith("вуз/")) return "amber";
  return "blue";
}
