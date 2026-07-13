import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { VisitSummary } from "@/lib/types";
import { renderVisitRecordPdf } from "@/lib/pdf/visit-record-doc";

export const maxDuration = 60;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const [{ data: visit }, { data: profile }] = await Promise.all([
    supabase.from("visit_summaries").select("*").eq("id", id).maybeSingle<VisitSummary>(),
    supabase.from("profiles").select("first_name").eq("id", user.id).maybeSingle(),
  ]);
  if (!visit) {
    return NextResponse.json({ error: "Visit not found." }, { status: 404 });
  }

  const buffer = await renderVisitRecordPdf({
    visit,
    firstName: profile?.first_name ?? null,
    generatedAt: new Date().toISOString(),
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="recal-visit-record-${visit.visit_date}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
