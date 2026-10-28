/** Пометка «новый» у пресета, созданного в этой сессии. */
function NewBadge() {
  return (
    <span className="shrink-0 rounded-lg bg-success-soft px-1.5 py-px text-micro whitespace-nowrap text-approve-foreground">
      новый
    </span>
  );
}

export { NewBadge };
