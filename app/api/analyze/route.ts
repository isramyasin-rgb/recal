import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import {
  FLAG_ENGINE_MODEL,
  FLAG_ENGINE_SYSTEM_PROMPT,
  JSON_RETRY_PROMPT,
  parseAnalysis,
} from "@/lib/flag-engine";
import type { RecordAnalysis } from "@/lib/types";

export const maxDuration = 300;

const FREE_TIER_ANALYSES_PER_MONTH = 2;
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

type ContentBlock =
  | {
      type: "document";
      source: { type: "base64"; media_type: "application/pdf"; data: string };
    }
  | {
      type: "image";
      source: {
        type: "base64";
        media_type: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
        data: string;
      };
    }
  | { type: "text"; text: string };

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let recordId: string;
  try {
    const body = await request.json();
    recordId = body.recordId;
    if (typeof recordId !== "string") throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // RLS guarantees this only returns the user's own record.
  const { data: record } = await supabase
    .from("records")
    .select("*")
    .eq("id", recordId)
    .maybeSingle();
  if (!record) {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }

  // Free-tier gate: 2 analyses per calendar month, metered by timestamps only.
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.plan !== "paid") {
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const { count } = await supabase
      .from("analysis_events")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStart.toISOString());
    if ((count ?? 0) >= FREE_TIER_ANALYSES_PER_MONTH) {
      return NextResponse.json(
        {
          error:
            "You've used both of this month's free analyses. Your uploaded file is saved — you can analyze it when your allowance resets at the start of next month, or when paid plans arrive.",
          code: "limit_reached",
        },
        { status: 402 }
      );
    }
  }

  // Pull the files from private storage (still under the user's own session).
  const content: ContentBlock[] = [];
  let totalBytes = 0;
  for (let i = 0; i < record.file_paths.length; i++) {
    const path = record.file_paths[i];
    const { data: blob, error: downloadError } = await supabase.storage
      .from("records")
      .download(path);
    if (downloadError || !blob) {
      return NextResponse.json(
        { error: "We couldn't read one of the uploaded files. Try uploading again." },
        { status: 500 }
      );
    }
    totalBytes += blob.size;
    if (totalBytes > MAX_TOTAL_BYTES) {
      return NextResponse.json(
        {
          error:
            "These files are too large to analyze together (over 20 MB). Try uploading fewer pages at a time.",
        },
        { status: 413 }
      );
    }
    const data = Buffer.from(await blob.arrayBuffer()).toString("base64");
    const mediaType = blob.type;
    if (mediaType === "application/pdf") {
      content.push({
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data },
      });
    } else if (IMAGE_TYPES.has(mediaType)) {
      content.push({
        type: "image",
        source: {
          type: "base64",
          media_type: mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
          data,
        },
      });
    } else {
      return NextResponse.json(
        { error: "Only PDF and image files (JPEG, PNG, GIF, WebP) can be analyzed." },
        { status: 415 }
      );
    }
  }
  content.push({
    type: "text",
    text: "Please read the attached file(s) — my medical record — and return the JSON analysis.",
  });

  const anthropic = new Anthropic();
  let analysis: RecordAnalysis | null = null;
  let lastError = "";

  try {
    const first = await anthropic.messages
      .stream({
        model: FLAG_ENGINE_MODEL,
        max_tokens: 16000,
        system: FLAG_ENGINE_SYSTEM_PROMPT,
        messages: [{ role: "user", content }],
      })
      .finalMessage();
    const firstText = first.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    try {
      analysis = parseAnalysis(firstText);
    } catch {
      // Retry once with a corrective instruction, per spec.
      const second = await anthropic.messages
        .stream({
          model: FLAG_ENGINE_MODEL,
          max_tokens: 16000,
          system: FLAG_ENGINE_SYSTEM_PROMPT,
          messages: [
            { role: "user", content },
            { role: "assistant", content: [{ type: "text", text: firstText || "(empty)" }] },
            { role: "user", content: JSON_RETRY_PROMPT },
          ],
        })
        .finalMessage();
      const secondText = second.content
        .filter((b) => b.type === "text")
        .map((b) => b.text)
        .join("");
      analysis = parseAnalysis(secondText);
    }
  } catch (err) {
    lastError = err instanceof Error ? err.message : "analysis_failed";
    analysis = null;
  }

  if (!analysis) {
    await supabase
      .from("records")
      .update({ analysis_error: lastError.slice(0, 500) })
      .eq("id", recordId);
    return NextResponse.json(
      {
        error:
          "The analysis didn't come back in a usable form. Nothing is wrong with your file — please try again in a moment.",
      },
      { status: 502 }
    );
  }

  // Persist the analysis, then meter the usage (timestamps only).
  const { error: updateError } = await supabase
    .from("records")
    .update({ analysis_json: analysis, analysis_error: null })
    .eq("id", recordId);
  if (updateError) {
    return NextResponse.json(
      { error: "The analysis finished but couldn't be saved. Please try again." },
      { status: 500 }
    );
  }
  await supabase.from("analysis_events").insert({ user_id: user.id });

  return NextResponse.json({ ok: true, recordId });
}
