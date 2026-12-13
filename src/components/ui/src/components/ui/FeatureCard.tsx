
import Link from "next/link";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: string;
  label?: string;
  href?: string;
  footer?: string;
};

const baseClassName =
  "flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6";

export default function FeatureCard({
  title,
  description,
  icon,
  label,
  href,
  footer,
}: FeatureCardProps) {
  const className = [
    baseClassName,
    href
      ? "group transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)]"
      : "",
  ].join(" ");

  const content = (
    <>
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--background)] text-2xl text-[var(--secondary)]">
        {icon}
      </div>

      {label && (
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--secondary)]">
          {label}
        </p>
      )}

      <h3 className="font-semibold text-[var(--foreground)]">
        {title}
      </h3>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">
        {description}
      </p>

      {(footer || href) && (
        <span className="mt-6 text-sm font-medium text-[var(--secondary)]">
          {footer ?? "Descubrir →"}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <article className={className}>
      {content}
    </article>
  );
}
