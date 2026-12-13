export {
  buildCommandPaletteSections,
  flattenPaletteEntries,
  type PaletteEntry,
  type PaletteEntryAction,
  type PaletteSearchInput,
  type PaletteSection,
} from "./model/search";
export { useCommandPaletteStore, type PaletteScopeFilter } from "./model/store";
export {
  CommandPaletteDialog,
  type CommandPaletteDialogProps,
} from "./ui/command-palette-dialog";
