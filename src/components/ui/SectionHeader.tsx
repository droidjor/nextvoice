type SectionHeaderProps = {
  title: string;
  description?: string;
};

export default function SectionHeader({
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-[var(--foreground)]">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-sm text-[var(--muted)]">
          {description}
        </p>
      )}
    </div>
  );
}
