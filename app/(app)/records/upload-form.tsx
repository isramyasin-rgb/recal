"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote } from "@/components/ui";

const ACCEPTED = "application/pdf,image/jpeg,image/png,image/gif,image/webp";
const MAX_TOTAL_BYTES = 20 * 1024 * 1024;

export function UploadForm() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [phase, setPhase] = useState<"idle" | "uploading" | "analyzing">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (files.length === 0) return;

    const total = files.reduce((sum, f) => sum + f.size, 0);
    if (total > MAX_TOTAL_BYTES) {
      setError("Together these files are over 20 MB. Try uploading fewer pages at a time.");
      return;
    }

    setPhase("uploading");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPhase("idle");
      setError("Your session expired. Please sign in again.");
      return;
    }

    const paths: string[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("records")
        .upload(path, file, { contentType: file.type || undefined });
      if (uploadError) {
        setPhase("idle");
        setError("A file didn't upload. Please check your connection and try again.");
        return;
      }
      paths.push(path);
    }

    const { data: record, error: insertError } = await supabase
      .from("records")
      .insert({
        user_id: user.id,
        file_paths: paths,
        file_names: files.map((f) => f.name),
      })
      .select("id")
      .single();
    if (insertError || !record) {
      setPhase("idle");
      setError("The upload couldn't be saved. Please try again.");
      return;
    }

    setPhase("analyzing");
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordId: record.id }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setPhase("idle");
      setError(body?.error ?? "The analysis didn't complete. Your file is saved — you can try again from the list below.");
      router.refresh();
      return;
    }

    router.push(`/records/${record.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-hairline bg-surface px-5 py-5"
    >
      <label htmlFor="record-files" className="text-base font-medium text-ink">
        Upload a record
      </label>
      <p className="mt-1 text-sm text-ink-soft">
        PDF or photos, up to 20 MB per analysis. You can select several files
        for one record — for example, photos of each page.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          id="record-files"
          type="file"
          multiple
          accept={ACCEPTED}
          disabled={phase !== "idle"}
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="block w-full text-base text-ink-soft file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-hairline-strong file:bg-surface file:px-4 file:text-base file:font-medium file:text-ink"
        />
        <Button
          type="submit"
          disabled={phase !== "idle" || files.length === 0}
          className="shrink-0"
        >
          {phase === "uploading"
            ? "Uploading"
            : phase === "analyzing"
              ? "Reading your record"
              : "Upload and analyze"}
        </Button>
      </div>
      {phase === "analyzing" ? (
        <p role="status" className="mt-3 text-sm text-ink-soft">
          Recal is reading your record now. This usually takes under a minute —
          please keep this page open.
        </p>
      ) : null}
      {error ? <div className="mt-3"><ErrorNote>{error}</ErrorNote></div> : null}
    </form>
  );
}
