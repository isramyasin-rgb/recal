import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

/**
 * Exports everything Recal holds about the signed-in user as a single JSON
 * file. Uploaded files are included as short-lived signed URLs (1 hour) so
 * the export stays a reasonable size.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const [profile, records, entries, notes, visits, letters] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("records").select("*").order("uploaded_at"),
    supabase.from("symptom_entries").select("*").order("created_at"),
    supabase.from("symptom_entry_notes").select("*").order("created_at"),
    supabase.from("visit_summaries").select("*").order("visit_date"),
    supabase.from("letters").select("*").order("created_at"),
  ]);

  // Signed URLs for uploaded files so the user can save the originals.
  const fileLinks: { path: string; url: string | null }[] = [];
  for (const record of records.data ?? []) {
    for (const path of record.file_paths as string[]) {
      const { data } = await supabase.storage
        .from("records")
        .createSignedUrl(path, 60 * 60);
      fileLinks.push({ path, url: data?.signedUrl ?? null });
    }
  }
  for (const entry of entries.data ?? []) {
    if (entry.photo_path) {
      const { data } = await supabase.storage
        .from("symptom-photos")
        .createSignedUrl(entry.photo_path, 60 * 60);
      fileLinks.push({ path: entry.photo_path, url: data?.signedUrl ?? null });
    }
  }

  const payload = {
    exported_at: new Date().toISOString(),
    note: "File links below are valid for one hour. Visit records and letters can also be downloaded as PDFs from their pages in the app.",
    account: { id: user.id, email: user.email },
    profile: profile.data,
    records: records.data,
    symptom_entries: entries.data,
    symptom_entry_notes: notes.data,
    visit_summaries: visits.data,
    letters: letters.data,
    uploaded_files: fileLinks,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="recal-export.json"',
      "Cache-Control": "no-store",
    },
  });
}
