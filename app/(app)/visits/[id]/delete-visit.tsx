"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote } from "@/components/ui";

export function DeleteVisitButton({ visitId }: { visitId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("visit_summaries")
      .delete()
      .eq("id", visitId);
    setPending(false);
    if (deleteError) {
      setError("The delete didn't complete. Please try again.");
      return;
    }
    router.push("/visits");
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Delete this visit record
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <p className="text-base text-ink">Permanently delete this visit record?</p>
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
