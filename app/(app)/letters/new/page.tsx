import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { LetterType, RecordAnalysis, VisitSummary } from "@/lib/types";
import { PageHeader } from "@/components/ui";
import { LETTER_TEMPLATES } from "@/lib/letters";
import { LetterBuilder } from "./letter-builder";

export const metadata: Metadata = { title: "New letter" };

function isLetterType(value: string | undefined): value is LetterType {
  return !!value && value in LETTER_TEMPLATES;
}

export default async function NewLetterPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; record?: string; visit?: string }>;
}) {
  const { type: typeParam, record: recordId, visit: visitId } = await searchParams;
  const type: LetterType = isLetterType(typeParam) ? typeParam : "records_request";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Prefill from context the user came from, so they never retype facts.
  const prefill: Record<string, string> = {};

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", user!.id)
    .maybeSingle();
  if (profile?.first_name) prefill.your_name = profile.first_name + " [LAST NAME]";

  if (recordId && type === "chart_amendment") {
    const { data: record } = await supabase
      .from("records")
      .select("analysis_json")
      .eq("id", recordId)
      .maybeSingle();
    const analysis = record?.analysis_json as RecordAnalysis | null;
    if (analysis?.chart_language?.length) {
      prefill.disputed_text = analysis.chart_language
        .map((c) => `"${c.phrase_found}" (${c.where})`)
        .join("\n");
    }
  }

  if (visitId) {
    const { data: visit } = await supabase
      .from("visit_summaries")
      .select("*")
      .eq("id", visitId)
      .maybeSingle<VisitSummary>();
    if (visit) {
      if (visit.facility) {
        prefill.facility = visit.facility;
        prefill.provider = visit.facility;
      }
      prefill.visit_date = visit.visit_date;
      if (visit.spoken_to) prefill.spoken_to = visit.spoken_to;
      const account = [
        visit.reported ? `Reported: ${visit.reported}` : null,
        visit.requested ? `Requested: ${visit.requested}` : null,
        visit.outcome ? `Done / not done: ${visit.outcome}` : null,
      ]
        .filter(Boolean)
        .join("\n");
      if (account) prefill.what_happened = account;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <PageHeader
        title={LETTER_TEMPLATES[type].title}
        lede={LETTER_TEMPLATES[type].description}
      />
      <LetterBuilder type={type} prefill={prefill} />
    </div>
  );
}
