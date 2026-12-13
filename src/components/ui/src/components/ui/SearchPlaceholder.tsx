
type SearchPlaceholderProps = {
  title: string;
  description: string;
  placeholder: string;
};

export default function SearchPlaceholder({
  title,
  description,
  placeholder,
}: SearchPlaceholderProps) {
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
    >
      <div className="space-y-2">
        <h2 className="font-semibold text-[var(--foreground)]">
          {title}
        </h2>

        <p className="text-sm text-[var(--muted)]">
          {description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-lg border border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--muted)]">
        <span aria-hidden="true">⌕</span>
        <span className="flex-1">{placeholder}</span>
        <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-1 text-xs">
          Próximamente
        </span>
      </div>
    </section>
  );
}
