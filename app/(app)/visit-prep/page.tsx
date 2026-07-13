import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buildVisitPrep } from "@/lib/visit-prep";
import { AiDisclaimer, EmptyState, PageHeader } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Visit prep" };

const RANGES = [
  { days: "30", label: "Last 30 days" },
  { days: "90", label: "Last 90 days" },
  { days: "180", label: "Last 180 days" },
  { days: "all", label: "Everything" },
];

const PRIORITY_LABEL = {
  ask_soon: "Ask soon",
  pattern: "Pattern in your log",
  worth_asking: "Worth asking",
} as const;

export default async function VisitPrepPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const { days } = await searchParams;
  const selected = days && (days === "all" || Number(days) > 0) ? days : "90";
  const rangeDays = selected === "all" ? null : Number(selected);

  const supabase = await createClient();
  const data = await buildVisitPrep(supabase, rangeDays);
  const isEmpty = data.entries.length === 0 && data.flags.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        title="Visit prep"
        lede="One screen to read in the appointment: your symptoms, your open questions, and what your records left unresolved."
        action={
          !isEmpty ? (
            <a
              href={`/api/pdf/visit-prep?days=${selected}`}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-crimson px-5 text-base font-medium text-white transition-colors duration-150 hover:bg-crimson-deep"
            >
              Download PDF
            </a>
          ) : undefined
        }
      />

      <nav aria-label="Time range" className="flex flex-wrap gap-2">
        {RANGES.map((range) => (
          <Link
            key={range.days}
            href={`/visit-prep?days=${range.days}`}
            aria-current={selected === range.days ? "true" : undefined}
            className={`inline-flex min-h-9 items-center rounded-md border px-3 text-sm transition-colors duration-150 ${
              selected === range.days
                ? "border-crimson bg-crimson-tint font-medium text-crimson"
                : "border-hairline bg-surface text-ink-soft hover:border-hairline-strong hover:text-ink"
            }`}
          >
            {range.label}
          </Link>
        ))}
      </nav>

      {isEmpty ? (
        <EmptyState title="Nothing to compile yet">
          <p>
            Visit prep pulls together your{" "}
            <Link href="/log" className="text-crimson underline underline-offset-4">
              symptom log
            </Link>{" "}
            and the flags from your{" "}
            <Link href="/records" className="text-crimson underline underline-offset-4">
              analyzed records
            </Link>
            . Once you&apos;ve logged a symptom or analyzed a record, this page
            becomes the one thing to open in the waiting room.
          </p>
        </EmptyState>
      ) : (
        <>
          {data.questions.length > 0 ? (
            <section aria-labelledby="questions-heading">
              <h2 id="questions-heading" className="text-lg font-semibold text-ink">
                Questions for this visit
              </h2>
              <ol className="mt-3 flex flex-col gap-2">
                {data.questions.map((q, i) => (
                  <li
                    key={i}
                    className="rounded-md border border-hairline bg-surface px-4 py-3"
                  >
                    <p className="text-sm font-semibold uppercase tracking-wide text-flag-ink">
                      {PRIORITY_LABEL[q.priority]}
                    </p>
                    <p className="mt-0.5 text-base text-ink">
                      {i + 1}. {q.question}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {data.symptomCounts.length > 0 ? (
            <section aria-labelledby="patterns-heading">
              <h2 id="patterns-heading" className="text-lg font-semibold text-ink">
                Symptom summary
                {data.since ? (
                  <span className="ml-2 text-sm font-normal text-ink-faint">
                    since {formatDate(data.since)}
                  </span>
                ) : null}
              </h2>
              <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
                {data.symptomCounts.map((s) => (
                  <li key={s.symptom} className="flex items-baseline gap-4 px-4 py-3">
                    <span className="flex-1 font-medium text-ink">{s.symptom}</span>
                    <span className="text-sm text-ink-soft">
                      {s.count} {s.count === 1 ? "entry" : "entries"}
                    </span>
                    <span className="text-sm text-ink-soft">max {s.maxSeverity}/10</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {data.entries.length > 0 ? (
            <section aria-labelledby="timeline-heading">
              <h2 id="timeline-heading" className="text-lg font-semibold text-ink">
                Timeline
              </h2>
              <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
                {data.entries.map((entry) => (
                  <li key={entry.id} className="flex items-baseline gap-4 px-4 py-3">
                    <span className="w-40 shrink-0 text-sm text-ink-faint">
                      {formatDateTime(entry.created_at)}
                    </span>
                    <span className="flex-1 text-base text-ink">
                      {entry.symptom}
                      {entry.body_location ? (
                        <span className="text-ink-soft"> — {entry.body_location}</span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-sm text-ink-soft">
                      {entry.severity}/10
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {data.flags.length > 0 ? (
            <section aria-labelledby="open-items-heading">
              <h2 id="open-items-heading" className="text-lg font-semibold text-ink">
                Open items from your records
              </h2>
              <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
                {data.flags.map((flag, i) => (
                  <li key={i} className="px-4 py-3">
                    <p className="text-base text-ink">{flag.observation}</p>
                    <p className="mt-0.5 text-sm text-ink-faint">
                      Source: {flag.source_file}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <AiDisclaimer />
        </>
      )}
    </div>
  );
}
