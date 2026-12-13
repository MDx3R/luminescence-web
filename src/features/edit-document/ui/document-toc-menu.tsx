"use client";

import {
  extractTocFromMarkdown,
  extractTocFromTipTap,
  type TipTapDocument,
  type TocEntry,
} from "@/entities/document";
import { useEditDocumentStore } from "@/features/edit-document/model/store";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { MenuSurface, type MenuSurfaceItem } from "@/shared/ui/menu";

export interface DocumentTocMenuProps {
  markdown: string;
  tiptap?: TipTapDocument;
  onSelectHeading?: (entry: TocEntry) => void;
}

/**
 * Кнопка и всплывающее меню оглавления документа (вариант `toc` из MenuSurface).
 * Строится из заголовков H1–H3 через `extractTocFromMarkdown` / `extractTocFromTipTap`.
 */
export function DocumentTocMenu({
  markdown,
  tiptap,
  onSelectHeading,
}: DocumentTocMenuProps) {
  const tocOpen = useEditDocumentStore((state) => state.tocOpen);
  const setTocOpen = useEditDocumentStore((state) => state.setTocOpen);
  const activeHeadingId = useEditDocumentStore(
    (state) => state.activeHeadingId
  );
  const setActiveHeadingId = useEditDocumentStore(
    (state) => state.setActiveHeadingId
  );

  const fromMarkdown = extractTocFromMarkdown(markdown);
  const entries =
    fromMarkdown.length > 0
      ? fromMarkdown
      : tiptap
        ? extractTocFromTipTap(tiptap)
        : [];

  const handleSelect = (entry: TocEntry) => {
    setActiveHeadingId(entry.id);
    setTocOpen(false);
    if (onSelectHeading) {
      onSelectHeading(entry);
      return;
    }
    const headings = document.querySelectorAll<HTMLElement>(
      ".document-prose h1, .document-prose h2, .document-prose h3"
    );
    for (const heading of headings) {
      if (heading.textContent?.trim() === entry.text) {
        heading.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      }
    }
  };

  const items: MenuSurfaceItem[] =
    entries.length > 0
      ? [
          { type: "group", id: "toc-group", label: "Оглавление" },
          ...entries.map((entry) => ({
            id: entry.id,
            label: entry.text,
            tocLevel: entry.level,
            current: activeHeadingId === entry.id,
            onClick: () => handleSelect(entry),
          })),
        ]
      : [
          {
            id: "toc-empty",
            label: "В документе пока нет заголовков",
            disabled: true,
          },
        ];

  return (
    <div className="relative">
      <IconButton
        size="md"
        active={tocOpen}
        aria-expanded={tocOpen}
        aria-haspopup="menu"
        label="Оглавление"
        tooltip="Оглавление"
        onClick={() => setTocOpen(!tocOpen)}
      >
        <Icon name="list" size="md" />
      </IconButton>

      {tocOpen ? (
        <div className="absolute top-[calc(100%+var(--space-1))] right-0 z-30">
          <MenuSurface aria-label="Оглавление документа" items={items} />
        </div>
      ) : null}
    </div>
  );
}
