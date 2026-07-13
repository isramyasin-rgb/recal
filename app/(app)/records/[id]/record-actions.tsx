"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote } from "@/components/ui";

export function DeleteRecordButton({
  recordId,
  filePaths,
}: {
  recordId: string;
  filePaths: string[];
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    // Files first, then the row. RLS restricts both to the owner.
    const { error: storageError } = await supabase.storage
      .from("records")
      .remove(filePaths);
    const { error: rowError } = await supabase
      .from("records")
      .delete()
      .eq("id", recordId);
    setPending(false);
    if (storageError || rowError) {
      setError("The delete didn't complete. Please try again.");
      return;
    }
    router.push("/records");
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Delete this record
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <p className="text-base text-ink">
        Permanently delete this record and its analysis?
      </p>
      <div className="flex gap-3">
        <Button variant="danger" onClick={handleDelete} disabled={pending}>
          {pending ? "Deleting" : "Yes, delete permanently"}
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
          Keep it
        </Button>
      </div>
    </div>
  );
}

export function ReanalyzeButton({ recordId }: { recordId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    setPending(true);
    setError(null);
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordId }),
    });
    setPending(false);
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "The analysis didn't complete. Please try again.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <Button onClick={handleAnalyze} disabled={pending}>
        {pending ? "Reading your record" : "Analyze this record"}
      </Button>
      {pending ? (
        <p role="status" className="text-sm text-ink-soft">
          This usually takes under a minute — please keep this page open.
        </p>
      ) : null}
    </div>
  );
}
