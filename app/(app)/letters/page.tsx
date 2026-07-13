import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Letter } from "@/lib/types";
import { PageHeader } from "@/components/ui";
import { LETTER_TEMPLATES } from "@/lib/letters";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Letters" };

export default async function LettersPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("letters")
    .select("id, type, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  const letters = (data ?? []) as Pick<Letter, "id" | "type" | "created_at">[];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Letters"
        lede="Formal words, without the formality tax. Recal drafts; you review and edit every line before anything leaves your hands."
      />

      <section aria-labelledby="templates-heading">
        <h2 id="templates-heading" className="text-lg font-semibold text-ink">
          Start a letter
        </h2>
        <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
          {(Object.keys(LETTER_TEMPLATES) as (keyof typeof LETTER_TEMPLATES)[]).map(
            (type) => (
              <li key={type}>
                <Link
                  href={`/letters/new?type=${type}`}
                  className="block px-4 py-4 transition-colors duration-150 hover:bg-paper"
                >
                  <p className="text-base font-medium text-ink">
                    {LETTER_TEMPLATES[type].title}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-soft">
                    {LETTER_TEMPLATES[type].description}
                  </p>
                </Link>
              </li>
            )
          )}
        </ul>
      </section>

      {letters.length > 0 ? (
        <section aria-labelledby="saved-heading">
          <h2 id="saved-heading" className="text-lg font-semibold text-ink">
            Your letters
          </h2>
          <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
            {letters.map((letter) => (
              <li key={letter.id}>
                <Link
                  href={`/letters/${letter.id}`}
                  className="flex min-h-12 flex-wrap items-baseline gap-x-4 px-4 py-3 transition-colors duration-150 hover:bg-paper"
                >
                  <span className="font-medium text-ink">
                    {LETTER_TEMPLATES[letter.type].title}
                  </span>
                  <span className="text-sm text-ink-faint">
                    {formatDateTime(letter.created_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
