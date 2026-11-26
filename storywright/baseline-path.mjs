/**
 * Путь эталона: <group>/<Component>/<state>.png — как shots/components в дизайн-системе.
 *
 * @param {{ title: string; id: string; name: string; exportName?: string }} story
 * @returns {string} относительный путь с расширением .png
 */
export function baselineRel(story) {
  const segments = story.title.split("/").filter(Boolean);
  const group = segments[0];
  const component = segments[segments.length - 1];
  const state = storyStateId(story);
  return `${group}/${component}/${state}.png`;
}

/**
 * @param {{ title: string; id: string; name: string; exportName?: string }} story
 */
export function storyStateId(story) {
  const source = story.exportName ?? story.name;
  return toKebabAscii(source);
}

/** @param {string} name */
function toKebabAscii(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();
}