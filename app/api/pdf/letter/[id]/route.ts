import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Letter } from "@/lib/types";
import { LETTER_TEMPLATES } from "@/lib/letters";
import { renderLetterPdf } from "@/lib/pdf/letter-doc";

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

  const { data: letter } = await supabase
    .from("letters")
    .select("*")
    .eq("id", id)
    .maybeSingle<Letter>();
  if (!letter) {
    return NextResponse.json({ error: "Letter not found." }, { status: 404 });
  }

  const buffer = await renderLetterPdf({
    title: LETTER_TEMPLATES[letter.type].title,
    content: letter.content,
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="recal-${letter.type}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
