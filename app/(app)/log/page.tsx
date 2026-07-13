import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { SymptomEntry } from "@/lib/types";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { formatDate, formatTime, dayKey } from "@/lib/format";

export const metadata: Metadata = { title: "Symptom log" };

export default async function LogPage({
  searchParams,
}: {
  searchParams: Promise<{ symptom?: string }>;
}) {
  const { symptom } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("symptom_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (symptom) query = query.eq("symptom", symptom);

  const [{ data: entries }, { data: allEntries }] = await Promise.all([
    query,
    supabase
      .from("symptom_entries")
      .select("symptom")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  const symptoms = [...new Set((allEntries ?? []).map((e) => e.symptom))];
  const list = (entries ?? []) as SymptomEntry[];

  // Group by local day for the timeline.
  const groups: { day: string; label: string; items: SymptomEntry[] }[] = [];
  for (const entry of list) {
    const key = dayKey(entry.created_at);
    const last = groups[groups.length - 1];
    if (last && last.day === key) {
      last.items.push(entry);
    } else {
      groups.push({
        day: key,
        label: formatDate(entry.created_at),
        items: [entry],
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Symptom log"
        lede="Each entry is timestamped by the server the moment you save it, and can never be edited — that is what makes it credible."
        action={<ButtonLink href="/log/new">Log a symptom</ButtonLink>}
      />

      {symptoms.length > 1 ? (
        <nav aria-label="Filter by symptom" className="flex flex-wrap gap-2">
          <FilterChip href="/log" active={!symptom} label="All" />
          {symptoms.map((s) => (
            <FilterChip
              key={s}
              href={`/log?symptom=${encodeURIComponent(s)}`}
              active={symptom === s}
              label={s}
            />
          ))}
        </nav>
      ) : null}

      {list.length === 0 ? (
        <EmptyState title={symptom ? `No entries for “${symptom}” yet` : "Your log starts with one entry"}>
          <p>
            When something hurts, or feels off, write it down here — even a
            sentence. Each entry gets a server timestamp, so later you can
            show exactly when things happened and how often. That record is
            hard to argue with.
          </p>
          <p className="mt-3">
            <Link href="/log/new" className="text-crimson underline underline-offset-4">
              Log your first symptom
            </Link>
          </p>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <section key={group.day} aria-label={group.label}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
                {group.label}
              </h2>
              <ul className="mt-2 divide-y divide-hairline rounded-md border border-hairline bg-surface">
                {group.items.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/log/${entry.id}`}
                      className="flex min-h-14 items-baseline gap-4 px-4 py-3 transition-colors duration-150 hover:bg-paper"
                    >
                      <span className="w-16 shrink-0 text-sm text-ink-faint">
                        {formatTime(entry.created_at)}
                      </span>
                      <span className="flex-1">
                        <span className="font-medium text-ink">{entry.symptom}</span>
                        {entry.body_location ? (
                          <span className="text-ink-soft"> — {entry.body_location}</span>
                        ) : null}
                        {entry.context ? (
                          <span className="mt-0.5 block text-sm text-ink-soft">
                            {entry.context.length > 120
                              ? entry.context.slice(0, 120) + "…"
                              : entry.context}
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-sm text-ink-soft">
                        {entry.severity}/10
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-9 items-center rounded-md border px-3 text-sm transition-colors duration-150 ${
        active
          ? "border-crimson bg-crimson-tint font-medium text-crimson"
          : "border-hairline bg-surface text-ink-soft hover:border-hairline-strong hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}
