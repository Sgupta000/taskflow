interface RoutePlaceholderProps {
  readonly title: string;
  readonly description: string;
  readonly phase: string;
}

export function RoutePlaceholder({ title, description, phase }: RoutePlaceholderProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-600)]">
        {phase}
      </p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">{description}</p>
    </section>
  );
}
