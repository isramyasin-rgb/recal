/** Database row types. Keep in sync with supabase/schema.sql. */

export type Profile = {
  id: string;
  first_name: string | null;
  plan: "free" | "paid";
  created_at: string;
};

export type RecordRow = {
  id: string;
  user_id: string;
  file_paths: string[];
  file_names: string[];
  uploaded_at: string;
  analysis_json: RecordAnalysis | null;
  analysis_error: string | null;
};

export type SymptomEntry = {
  id: string;
  user_id: string;
  symptom: string;
  severity: number;
  body_location: string | null;
  duration: string | null;
  context: string | null;
  photo_path: string | null;
  created_at: string;
};

export type SymptomEntryNote = {
  id: string;
  entry_id: string;
  user_id: string;
  note: string;
  created_at: string;
};

export type VisitSummary = {
  id: string;
  user_id: string;
  visit_date: string;
  facility: string | null;
  reported: string;
  requested: string | null;
  outcome: string | null;
  spoken_to: string | null;
  created_at: string;
};

export type LetterType = "records_request" | "chart_amendment" | "grievance";

export type Letter = {
  id: string;
  user_id: string;
  type: LetterType;
  content: string;
  created_at: string;
};

/** Output shape of the flag engine (validated with zod in lib/flag-engine.ts). */
export type RecordAnalysis = {
  is_medical_record: boolean;
  not_medical_record_note?: string | null;
  translation: { section: string; plain_language: string; basis_quote?: string | null }[];
  flags: {
    observation: string;
    why_it_matters: string;
    question_to_ask: string;
    urgency: "worth_asking" | "ask_soon";
    basis_quote?: string | null;
    reference_note?: string | null;
    reference_url?: string | null;
  }[];
  chart_language: {
    phrase_found: string;
    where: string;
    what_it_can_mean: string;
  }[];
  summary: string;
};
