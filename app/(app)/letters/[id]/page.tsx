import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Letter } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { LETTER_TEMPLATES } from "@/lib/letters";
import { DeleteLetterButton } from "./delete-letter";

export const metadata: Metadata = { title: "Letter" };

export default async function LetterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: letter } = await supabase
    .from("letters")
    .select("*")
    .eq("id", id)
    .maybeSingle<Letter>();
  if (!letter) notFound();

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <nav aria-label="Breadcrumb">
        <Link
          href="/letters"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          Back to letters
        </Link>
      </nav>

      <header className="border-b border-hairline pb-5">
        <h1 className="text-xl font-semibold text-ink">
          {LETTER_TEMPLATES[letter.type].title}
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          Saved {formatDateTime(letter.created_at)}
        </p>
      </header>

      <div className="whitespace-pre-wrap rounded-md border border-hairline bg-surface px-5 py-5 font-mono text-sm leading-relaxed text-ink">
        {letter.content}
      </div>

      <div className="flex flex-wrap gap-3">
        <a
          href={`/api/pdf/letter/${letter.id}`}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-crimson px-5 text-base font-medium text-white transition-colors duration-150 hover:bg-crimson-deep"
        >
          Download as PDF
        </a>
      </div>

      <section className="border-t border-hairline pt-5">
        <DeleteLetterButton letterId={letter.id} />
      </section>
    </div>
  );
}
