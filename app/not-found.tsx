import Link from "next/link";
import { Wordmark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-5 py-16">
      <Wordmark />
      <h1 className="mt-8 text-xl font-semibold text-ink">
        That page isn&apos;t here
      </h1>
      <p className="mt-2 text-base text-ink-soft">
        The page may have been deleted — when you delete something in Recal,
        it&apos;s truly gone — or the link may be wrong.
      </p>
      <p className="mt-6">
        <Link href="/log" className="text-crimson underline underline-offset-4">
          Go to your symptom log
        </Link>
      </p>
    </main>
  );
}
