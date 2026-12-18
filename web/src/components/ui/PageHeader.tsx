import React from "react";
import type { LucideIcon } from "lucide-react";

export interface PageHeaderProps {
  /** Small category label shown above the title */
  eyebrow?: string;
  /** Icon rendered beside the eyebrow label */
  icon?: LucideIcon;
  /** Tailwind text colour class for the icon, e.g. "text-instrument-fd" */
  iconClassName?: string;
  title: string;
  description?: string;
  /** Optional call to action rendered on the right at desktop widths */
  action?: React.ReactNode;
}

/**
 * Standard page heading used by every route.
 *
 * Every page previously hand-rolled this block with slightly different
 * spacing and type sizes, so headings did not line up between routes.
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  icon: Icon,
  iconClassName = "text-primary dark:text-indigo-400",
  title,
  description,
  action,
}) => {
  return (
    <header className="flex flex-col gap-5 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        {eyebrow && (
          <div className="flex items-center gap-2">
            {Icon && <Icon className={`h-5 w-5 ${iconClassName}`} />}
            <span className="text-xs font-bold uppercase tracking-wider text-muted">{eyebrow}</span>
          </div>
        )}

        <h1 className="text-2xl font-extrabold tracking-tight text-body sm:text-3xl">{title}</h1>

        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        )}
      </div>

      {action && <div className="shrink-0 self-start md:self-auto">{action}</div>}
    </header>
  );
};
