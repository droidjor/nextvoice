type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export default function PageHeader({
  eyebrow,
  title,
  description,
}: PageHeaderProps) {
  return (
    <header className="space-y-3">
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          {eyebrow}
        </p>
      )}

      <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
        {title}
      </h1>

      {description && (
        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          {description}
        </p>
      )}
    </header>
  );
}
