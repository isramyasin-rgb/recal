import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import {
  LETTER_SYSTEM_PROMPT,
  LETTER_TEMPLATES,
  buildLetterUserPrompt,
} from "@/lib/letters";
import type { LetterType } from "@/lib/types";
import { FLAG_ENGINE_MODEL } from "@/lib/flag-engine";

export const maxDuration = 120;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let type: LetterType;
  let facts: Record<string, string>;
  try {
    const body = await request.json();
    type = body.type;
    facts = body.facts ?? {};
    if (!(type in LETTER_TEMPLATES) || typeof facts !== "object") throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Cap user-supplied fact sizes defensively.
  for (const key of Object.keys(facts)) {
    if (typeof facts[key] !== "string") delete facts[key];
    else facts[key] = facts[key].slice(0, 6000);
  }

  try {
    const anthropic = new Anthropic();
    const message = await anthropic.messages
      .stream({
        model: FLAG_ENGINE_MODEL,
        max_tokens: 4000,
        system: LETTER_SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildLetterUserPrompt(type, facts) }],
      })
      .finalMessage();
    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    if (!text) throw new Error("empty draft");
    return NextResponse.json({ draft: text });
  } catch {
    return NextResponse.json(
      { error: "The draft didn't come back. Please try again in a moment." },
      { status: 502 }
    );
  }
}
