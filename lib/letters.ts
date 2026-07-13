import type { LetterType } from "@/lib/types";

/**
 * Letter templates. The AI fills in a draft from the user's facts; the user
 * reviews and edits every word before saving or exporting. Letters are
 * factual and professional — firm, never threatening, no legal conclusions.
 */

export type LetterField = {
  name: string;
  label: string;
  hint?: string;
  multiline?: boolean;
  required?: boolean;
};

export const LETTER_TEMPLATES: Record<
  LetterType,
  { title: string; description: string; fields: LetterField[] }
> = {
  records_request: {
    title: "Medical records request",
    description:
      "Asks a provider for copies of your records under your HIPAA Right of Access (45 CFR § 164.524). Providers generally must respond within 30 days.",
    fields: [
      { name: "provider", label: "Provider or facility name", required: true },
      { name: "provider_address", label: "Facility address", hint: "If you know it. You can add it later." },
      { name: "your_name", label: "Your full name (as the patient)", required: true },
      { name: "date_of_birth", label: "Your date of birth", hint: "Helps the records office match your chart." },
      { name: "records_wanted", label: "Which records?", hint: "E.g. “all records from Jan 2025 to now”, or “ER visit notes and labs from March 3, 2026”.", multiline: true, required: true },
      { name: "delivery", label: "How do you want to receive them?", hint: "E.g. “electronic copies by email or portal”." },
    ],
  },
  chart_amendment: {
    title: "Chart amendment request",
    description:
      "Asks a provider to amend something inaccurate or incomplete in your chart, under your HIPAA right to amend (45 CFR § 164.526).",
    fields: [
      { name: "provider", label: "Provider or facility name", required: true },
      { name: "provider_address", label: "Facility address", hint: "If you know it." },
      { name: "your_name", label: "Your full name (as the patient)", required: true },
      { name: "date_of_birth", label: "Your date of birth" },
      { name: "visit_date", label: "Date of the visit or record in question" },
      { name: "disputed_text", label: "What does the chart say?", hint: "Quote the exact wording if you can.", multiline: true, required: true },
      { name: "correction", label: "What should it say instead?", hint: "The accurate version, in plain factual terms.", multiline: true, required: true },
      { name: "reason", label: "Why is the current version inaccurate or incomplete?", multiline: true, required: true },
    ],
  },
  grievance: {
    title: "Patient advocate letter",
    description:
      "A factual account of a care experience for a hospital's patient advocate or grievance office, with a clear statement of what you're asking for.",
    fields: [
      { name: "facility", label: "Hospital or clinic name", required: true },
      { name: "your_name", label: "Your full name (as the patient)", required: true },
      { name: "visit_date", label: "Date of the visit", required: true },
      { name: "spoken_to", label: "Who was involved?", hint: "Names and roles if you have them." },
      { name: "what_happened", label: "What happened?", hint: "Factual sequence: what you reported, what you asked for, what was done or not done.", multiline: true, required: true },
      { name: "impact", label: "How did this affect you?", hint: "Optional. Stick to facts: delayed care, worsened symptoms, extra costs.", multiline: true },
      { name: "resolution", label: "What are you asking for?", hint: "E.g. a review of the visit, a follow-up appointment, a documented response.", multiline: true, required: true },
    ],
  },
};

export const LETTER_SYSTEM_PROMPT = `You draft letters for patients who need their healthcare concerns taken seriously and documented. You write on the patient's behalf, in their voice, from facts they provide.

Rules:
- Factual and professional. Firm and clear, never threatening, never sarcastic, never emotional escalation.
- First person, plain English, short paragraphs. A busy records clerk or patient advocate should grasp the request in 20 seconds.
- State only facts the user gave you. NEVER invent details, dates, names, or events. Where needed information is missing, insert a clearly marked placeholder in square brackets, e.g. [FACILITY ADDRESS].
- No legal conclusions. Do not claim laws were broken, do not threaten lawsuits, regulators, or media. Citing the patient's rights is good: cite 45 CFR § 164.524 for records requests and 45 CFR § 164.526 for amendment requests, and mention the 30-day response timeframe for records requests.
- No diagnoses and no medical claims beyond what the user stated about their own experience.
- Structure: sender name placeholder block, date placeholder [DATE], recipient block, subject line, body, a specific request with a reasonable response timeframe, professional closing with the patient's name.
- Output ONLY the letter text. No commentary, no markdown formatting, no code fences.`;

export function buildLetterUserPrompt(
  type: LetterType,
  facts: Record<string, string>
): string {
  const template = LETTER_TEMPLATES[type];
  const lines = template.fields
    .map((f) => {
      const value = facts[f.name]?.trim();
      return value ? `${f.label}: ${value}` : null;
    })
    .filter(Boolean)
    .join("\n");
  return `Draft a "${template.title}" letter.\n\nFacts provided by the patient:\n${lines}\n\nRemember: only these facts, placeholders in square brackets for anything missing, output only the letter text.`;
}
