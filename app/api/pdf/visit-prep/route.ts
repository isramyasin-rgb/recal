import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildVisitPrep } from "@/lib/visit-prep";
import { renderVisitPrepPdf } from "@/lib/pdf/visit-prep-doc";

export const maxDuration = 60;

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const url = new URL(request.url);
  const daysParam = url.searchParams.get("days");
  const rangeDays =
    daysParam === "all" ? null : Math.max(1, Math.min(365, Number(daysParam) || 90));

  const [{ data: profile }, data] = await Promise.all([
    supabase.from("profiles").select("first_name").eq("id", user.id).maybeSingle(),
    buildVisitPrep(supabase, rangeDays),
  ]);

  const buffer = await renderVisitPrepPdf({
    data,
    firstName: profile?.first_name ?? null,
    generatedAt: new Date().toISOString(),
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="recal-visit-prep.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
