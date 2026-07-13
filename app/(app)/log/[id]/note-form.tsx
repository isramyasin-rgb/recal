"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Field, Textarea } from "@/components/ui";

export function NoteForm({ entryId }: { entryId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPending(false);
      setError("Your session expired. Please sign in again.");
      return;
    }
    const { error: insertError } = await supabase
      .from("symptom_entry_notes")
      .insert({ entry_id: entryId, user_id: user.id, note: note.trim() });
    setPending(false);
    if (insertError) {
      setError("The note didn't save. Please try again.");
      return;
    }
    setNote("");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <Field label="Add a note" htmlFor="note">
        <Textarea
          id="note"
          required
          maxLength={2000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="E.g. “Correction: this started Monday evening, not Tuesday.”"
        />
      </Field>
      <div>
        <Button type="submit" variant="secondary" disabled={pending || note.trim() === ""}>
          {pending ? "Saving" : "Add note"}
        </Button>
      </div>
    </form>
  );
}
