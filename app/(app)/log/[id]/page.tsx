import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SymptomEntry, SymptomEntryNote } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import { NoteForm } from "./note-form";

export const metadata: Metadata = { title: "Log entry" };

export default async function EntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: entry } = await supabase
    .from("symptom_entries")
    .select("*")
    .eq("id", id)
    .maybeSingle<SymptomEntry>();
  if (!entry) notFound();

  const { data: notes } = await supabase
    .from("symptom_entry_notes")
    .select("*")
    .eq("entry_id", id)
    .order("created_at", { ascending: true });

  let photoUrl: string | null = null;
  if (entry.photo_path) {
    const { data } = await supabase.storage
      .from("symptom-photos")
      .createSignedUrl(entry.photo_path, 60 * 60);
    photoUrl = data?.signedUrl ?? null;
  }

  const rows: { label: string; value: string | null }[] = [
    { label: "Severity", value: `${entry.severity}/10` },
    { label: "Location", value: entry.body_location },
    { label: "Duration", value: entry.duration },
    { label: "What was happening", value: entry.context },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <nav aria-label="Breadcrumb">
        <Link href="/log" className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink">
          Back to log
        </Link>
      </nav>

      <header className="border-b border-hairline pb-5">
        <h1 className="text-xl font-semibold text-ink">{entry.symptom}</h1>
        <p className="mt-1 text-base text-ink-soft">
          Recorded {formatDateTime(entry.created_at)} (server time)
        </p>
      </header>

      <dl className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
        {rows
          .filter((r) => r.value)
          .map((row) => (
            <div key={row.label} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:gap-4">
              <dt className="w-44 shrink-0 text-sm font-medium text-ink-faint">
                {row.label}
              </dt>
              <dd className="whitespace-pre-wrap text-base text-ink">{row.value}</dd>
            </div>
          ))}
      </dl>

      {photoUrl ? (
        <figure>
          {/* Signed URL from private storage; plain img keeps it simple. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt={`Photo attached to the ${entry.symptom} entry`}
            className="max-h-96 w-auto max-w-full rounded-md border border-hairline"
          />
          <figcaption className="mt-1 text-sm text-ink-faint">
            Photo attached when the entry was saved.
          </figcaption>
        </figure>
      ) : null}

      <section aria-labelledby="corrections">
        <h2 id="corrections" className="text-lg font-semibold text-ink">
          Corrections and follow-ups
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Entries can&apos;t be edited after saving — that&apos;s what makes
          your log credible. If something was wrong or incomplete, add a note
          here. Notes are timestamped and permanent too.
        </p>
        {notes && notes.length > 0 ? (
          <ul className="mt-4 divide-y divide-hairline rounded-md border border-hairline bg-surface">
            {(notes as SymptomEntryNote[]).map((note) => (
              <li key={note.id} className="px-4 py-3">
                <p className="whitespace-pre-wrap text-base text-ink">{note.note}</p>
                <p className="mt-1 text-sm text-ink-faint">
                  Added {formatDateTime(note.created_at)}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4">
          <NoteForm entryId={entry.id} />
        </div>
      </section>
    </div>
  );
}
