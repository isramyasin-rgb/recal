import Link from "next/link";
import { Wordmark } from "@/components/logo";

export function SiteHeader() {
  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 py-4 md:px-10">
        <Wordmark />
        <nav aria-label="Site">
          <ul className="flex items-center gap-5">
            <li className="hidden sm:block">
              <Link
                href="/methodology"
                className="inline-flex min-h-11 items-center text-base text-ink-soft hover:text-ink"
              >
                How flags work
              </Link>
            </li>
            <li>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center text-base text-ink-soft hover:text-ink"
              >
                Sign in
              </Link>
            </li>
            <li>
              <Link
                href="/signup"
                className="inline-flex min-h-11 items-center rounded-md bg-crimson px-4 text-base font-medium text-white transition-colors duration-150 hover:bg-crimson-deep"
              >
                Create account
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto w-full max-w-[1100px] px-5 py-8 md:px-10">
        <nav aria-label="Legal">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/methodology" className="text-sm text-ink-soft hover:text-ink">
                How Recal flags work
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-sm text-ink-soft hover:text-ink">
                Privacy and data handling
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-sm text-ink-soft hover:text-ink">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/disclaimer" className="text-sm text-ink-soft hover:text-ink">
                Medical disclaimer
              </Link>
            </li>
          </ul>
        </nav>
        <p className="mt-5 max-w-2xl text-sm text-ink-faint">
          Recal provides information to discuss with your care team. It is not
          medical advice, diagnosis, or treatment. If you may be experiencing
          an emergency, call your local emergency number.
        </p>
      </div>
    </footer>
  );
}
