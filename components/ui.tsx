import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/*
  Small set of shared primitives. Hairline borders, 4–6px radii,
  44px minimum touch targets, one crimson accent.
*/

function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

const buttonBase =
  "inline-flex items-center justify-center min-h-11 px-5 rounded-md text-base font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed";

const buttonVariants = {
  primary: "bg-crimson text-white hover:bg-crimson-deep",
  secondary:
    "bg-surface text-ink border border-hairline-strong hover:border-ink-faint",
  danger:
    "bg-surface text-critical-ink border border-critical-line hover:bg-critical-tint",
  quiet: "text-crimson hover:text-crimson-deep underline underline-offset-4",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttonVariants }) {
  return (
    <button
      className={cx(buttonBase, buttonVariants[variant], className)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof buttonVariants }) {
  return (
    <Link
      className={cx(buttonBase, buttonVariants[variant], className)}
      {...props}
    />
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-base font-medium text-ink">
        {label}
      </label>
      {hint ? <p className="text-sm text-ink-soft">{hint}</p> : null}
      {children}
    </div>
  );
}

const inputBase =
  "w-full min-h-11 rounded-md border border-hairline-strong bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-faint focus:border-ink-faint";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(inputBase, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cx(inputBase, "min-h-24 leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cx(inputBase, className)} {...props}>
      {children}
    </select>
  );
}

export function PageHeader({
  title,
  lede,
  action,
}: {
  title: string;
  lede?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold text-ink">{title}</h1>
        {lede ? <p className="mt-1 text-base text-ink-soft">{lede}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

/**
 * Required on every screen that shows AI-generated output.
 */
export function AiDisclaimer() {
  return (
    <p
      role="note"
      className="rounded-md border border-hairline bg-surface px-4 py-3 text-sm text-ink-soft"
    >
      Recal provides information to discuss with your care team. It is not
      medical advice, diagnosis, or treatment.
    </p>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-md border border-critical-line bg-critical-tint px-4 py-3 text-base text-critical-ink"
    >
      {children}
    </p>
  );
}

export function OkNote({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="rounded-md border border-ok-line bg-ok-tint px-4 py-3 text-base text-ok-ink"
    >
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-md border border-hairline bg-surface px-5 py-8">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {children ? (
        <div className="mt-2 max-w-xl text-base text-ink-soft">{children}</div>
      ) : null}
    </div>
  );
}
