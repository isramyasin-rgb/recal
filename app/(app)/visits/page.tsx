import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { VisitSummary } from "@/lib/types";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { formatDateOnly } from "@/lib/format";

export const metadata: Metadata = { title: "Visits" };

export default async function VisitsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("visit_summaries")
    .select("id, visit_date, facility, reported, created_at")
    .order("visit_date", { ascending: false })
    .limit(100);
  const visits = (data ?? []) as Pick<
    VisitSummary,
    "id" | "visit_date" | "facility" | "reported" | "created_at"
  >[];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Visits"
        lede="After each appointment, write down what happened while it's fresh. Each visit becomes a dated record you can print, and feeds the letters below."
        action={<ButtonLink href="/visits/new">Record a visit</ButtonLink>}
      />

      {visits.length === 0 ? (
        <EmptyState title="Your paper trail starts after your next appointment">
          <p>
            Right after a visit — in the parking lot is fine — record what you
            reported, what you asked for, and what was or wasn&apos;t done.
            Recal turns it into a professional Patient Visit Record with
            timestamps. If a concern gets dismissed, this is the document that
            shows exactly when you raised it.
          </p>
        </EmptyState>
      ) : (
        <ul className="divide-y divide-hairline rounded-md border border-hairline bg-surface">
          {visits.map((visit) => (
            <li key={visit.id}>
              <Link
                href={`/visits/${visit.id}`}
                className="flex min-h-14 flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-paper"
              >
                <span className="font-medium text-ink">
                  {formatDateOnly(visit.visit_date)}
                </span>
                {visit.facility ? (
                  <span className="text-ink-soft">{visit.facility}</span>
                ) : null}
                <span className="w-full text-sm text-ink-soft sm:ml-auto sm:w-auto sm:max-w-xs sm:truncate">
                  {visit.reported.length > 90
                    ? visit.reported.slice(0, 90) + "…"
                    : visit.reported}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="rounded-md border border-hairline bg-surface px-5 py-5">
        <h2 className="text-lg font-semibold text-ink">Letters</h2>
        <p className="mt-1 max-w-xl text-base text-ink-soft">
          Recal drafts three kinds of letters — a records request, a chart
          amendment request, and a patient advocate letter. You review and edit
          every word before anything is exported.
        </p>
        <div className="mt-3">
          <ButtonLink href="/letters" variant="secondary">
            Go to letters
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
