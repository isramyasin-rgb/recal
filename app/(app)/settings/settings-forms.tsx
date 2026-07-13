"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Input, OkNote } from "@/components/ui";

export function NameForm({ currentName }: { currentName: string }) {
  const router = useRouter();
  const [name, setName] = useState(currentName);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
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
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ first_name: name.trim() })
      .eq("id", user.id);
    setPending(false);
    if (updateError) {
      setError("The name didn't save. Please try again.");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {saved ? <OkNote>Saved.</OkNote> : null}
      <div className="flex gap-3">
        <label htmlFor="first-name" className="sr-only">
          First name
        </label>
        <Input
          id="first-name"
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="max-w-xs"
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={pending || name.trim() === "" || name.trim() === currentName}
        >
          {pending ? "Saving" : "Save"}
        </Button>
      </div>
    </form>
  );
}

export function DeleteAccount() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    const response = await fetch("/api/account/delete", { method: "POST" });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setPending(false);
      setError(body?.error ?? "The account couldn't be deleted. Please try again.");
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Delete my account permanently
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <p className="text-base text-ink">
        This is permanent. Delete your account and all of your data?
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={handleDelete} disabled={pending}>
          {pending ? "Deleting everything" : "Yes, delete everything"}
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)} disabled={pending}>
          Keep my account
        </Button>
      </div>
    </div>
  );
}
