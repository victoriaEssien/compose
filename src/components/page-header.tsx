import { cn } from "@/lib/utils";

/**
 * One header shape for every page, so moving between them does not feel like
 * moving between products. Title left, actions right, both wrapping before
 * either truncates.
 */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-4", className)}>
      <div className="min-w-0">
        <h1 className="display-lg text-[1.75rem] text-balance sm:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="text-muted-foreground mt-2.5 max-w-xl text-sm leading-relaxed text-pretty">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** The next level down. Used for the bands within a page. */
export function SectionHeader({
  title,
  description,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2 className="font-display text-base">{title}</h2>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-sm text-pretty">{description}</p>
        )}
      </div>
      {actions}
    </div>
  );
}
