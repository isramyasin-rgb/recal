import Link from "next/link";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-baseline gap-0.5 text-lg font-semibold tracking-tight text-ink"
    >
      Recal
      <span aria-hidden className="text-crimson">
        .
      </span>
    </Link>
  );
}
