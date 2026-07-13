import type { SupabaseClient } from "@supabase/supabase-js";
import type { RecordAnalysis, RecordRow, SymptomEntry } from "@/lib/types";

/**
 * Assembles everything the user needs in the appointment:
 * the symptom timeline for the chosen window, open flags from analyzed
 * records, and a prioritized question list ("ask soon" first).
 * Used by both the visit-prep screen and its PDF export.
 */

export type VisitPrepFlag = {
  observation: string;
  question_to_ask: string;
  urgency: "worth_asking" | "ask_soon";
  source_file: string;
};

export type VisitPrepData = {
  rangeDays: number | null;
  since: string | null;
  entries: SymptomEntry[];
  flags: VisitPrepFlag[];
  questions: { question: string; priority: "ask_soon" | "worth_asking" | "pattern" }[];
  symptomCounts: { symptom: string; count: number; maxSeverity: number }[];
};

export async function buildVisitPrep(
  supabase: SupabaseClient,
  rangeDays: number | null
): Promise<VisitPrepData> {
  let since: string | null = null;
  if (rangeDays) {
    const d = new Date();
    d.setDate(d.getDate() - rangeDays);
    since = d.toISOString();
  }

  let entryQuery = supabase
    .from("symptom_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (since) entryQuery = entryQuery.gte("created_at", since);

  const [{ data: entriesData }, { data: recordsData }] = await Promise.all([
    entryQuery,
    supabase
      .from("records")
      .select("file_names, analysis_json")
      .not("analysis_json", "is", null)
      .order("uploaded_at", { ascending: false })
      .limit(25),
  ]);

  const entries = (entriesData ?? []) as SymptomEntry[];

  const flags: VisitPrepFlag[] = [];
  for (const record of (recordsData ?? []) as Pick<RecordRow, "file_names" | "analysis_json">[]) {
    const analysis = record.analysis_json as RecordAnalysis | null;
    if (!analysis?.is_medical_record) continue;
    for (const flag of analysis.flags) {
      flags.push({
        observation: flag.observation,
        question_to_ask: flag.question_to_ask,
        urgency: flag.urgency,
        source_file: record.file_names.join(", "),
      });
    }
  }
  flags.sort((a, b) =>
    a.urgency === b.urgency ? 0 : a.urgency === "ask_soon" ? -1 : 1
  );

  // Symptom patterns for the window: how often, how bad.
  const counts = new Map<string, { count: number; maxSeverity: number }>();
  for (const entry of entries) {
    const current = counts.get(entry.symptom) ?? { count: 0, maxSeverity: 0 };
    current.count += 1;
    current.maxSeverity = Math.max(current.maxSeverity, entry.severity);
    counts.set(entry.symptom, current);
  }
  const symptomCounts = [...counts.entries()]
    .map(([symptom, v]) => ({ symptom, ...v }))
    .sort((a, b) => b.count - a.count);

  // Prioritized questions: urgent flags, then recurring symptoms, then the rest.
  const questions: VisitPrepData["questions"] = [];
  const seen = new Set<string>();
  for (const flag of flags.filter((f) => f.urgency === "ask_soon")) {
    if (seen.has(flag.question_to_ask)) continue;
    seen.add(flag.question_to_ask);
    questions.push({ question: flag.question_to_ask, priority: "ask_soon" });
  }
  for (const s of symptomCounts.filter((s) => s.count >= 3)) {
    questions.push({
      question: `I've logged ${s.count} episodes of ${s.symptom.toLowerCase()} in this period, reaching ${s.maxSeverity}/10 — can we talk through what might be causing it and agree on a plan?`,
      priority: "pattern",
    });
  }
  for (const flag of flags.filter((f) => f.urgency === "worth_asking")) {
    if (seen.has(flag.question_to_ask)) continue;
    seen.add(flag.question_to_ask);
    questions.push({ question: flag.question_to_ask, priority: "worth_asking" });
  }

  return { rangeDays, since, entries, flags, questions, symptomCounts };
}
