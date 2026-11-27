/** Пометка «новый» у пресета, созданного в этой сессии. */
function NewBadge() {
  return (
    <span className="shrink-0 rounded-lg bg-success-tint px-[var(--space-1-5)] py-[var(--space-0-5)] text-ui-meta whitespace-nowrap text-success">
      новый
    </span>
  );
}

export { NewBadge };
