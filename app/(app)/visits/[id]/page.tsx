import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { VisitSummary } from "@/lib/types";
import { ButtonLink } from "@/components/ui";
import { formatDateOnly, formatDateTime } from "@/lib/format";
import { DeleteVisitButton } from "./delete-visit";

export const metadata: Metadata = { title: "Visit record" };

export default async function VisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: visit } = await supabase
    .from("visit_summaries")
    .select("*")
    .eq("id", id)
    .maybeSingle<VisitSummary>();
  if (!visit) notFound();

  const rows = [
    { label: "Facility", value: visit.facility },
    { label: "Spoke to", value: visit.spoken_to },
    { label: "What I reported", value: visit.reported },
    { label: "What I requested", value: visit.requested },
    { label: "What was done / not done", value: visit.outcome },
  ];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <nav aria-label="Breadcrumb">
        <Link
          href="/visits"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          Back to visits
        </Link>
      </nav>

      <header className="border-b border-hairline pb-5">
        <h1 className="text-xl font-semibold text-ink">
          Visit on {formatDateOnly(visit.visit_date)}
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          Recorded {formatDateTime(visit.created_at)} (server time)
        </p>
      </header>

      <dl className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
        {rows
          .filter((r) => r.value)
          .map((row) => (
            <div key={row.label} className="px-4 py-3">
              <dt className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
                {row.label}
              </dt>
              <dd className="mt-1 whitespace-pre-wrap text-base text-ink">
                {row.value}
              </dd>
            </div>
          ))}
      </dl>

      <div className="flex flex-wrap gap-3">
        <a
          href={`/api/pdf/visit-record/${visit.id}`}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-crimson px-5 text-base font-medium text-white transition-colors duration-150 hover:bg-crimson-deep"
        >
          Download Patient Visit Record (PDF)
        </a>
        <ButtonLink href={`/letters/new?visit=${visit.id}`} variant="secondary">
          Draft a letter about this visit
        </ButtonLink>
      </div>

      <section className="border-t border-hairline pt-5">
        <DeleteVisitButton visitId={visit.id} />
      </section>
    </div>
  );
}
