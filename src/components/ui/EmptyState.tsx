type EmptyStateProps = {
  icon?: string;
  title: string;
  description: string;
  label?: string;
};

export default function EmptyState({
  icon = "◎",
  title,
  description,
  label,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--background)] text-3xl text-[var(--secondary)]">
        {icon}
      </div>

      <h3 className="text-lg font-semibold text-[var(--foreground)]">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>

      {label && (
        <p className="mt-4 text-xs font-medium text-[var(--secondary)]">
          {label}
        </p>
      )}
    </div>
  );
}
