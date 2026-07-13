"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AiDisclaimer, Button, ErrorNote, Field, Input, Textarea } from "@/components/ui";
import { LETTER_TEMPLATES } from "@/lib/letters";
import type { LetterType } from "@/lib/types";

export function LetterBuilder({
  type,
  prefill,
}: {
  type: LetterType;
  prefill: Record<string, string>;
}) {
  const router = useRouter();
  const template = LETTER_TEMPLATES[type];
  const [facts, setFacts] = useState<Record<string, string>>(prefill);
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, setPending] = useState<"idle" | "drafting" | "saving">("idle");
  const [error, setError] = useState<string | null>(null);

  function setFact(name: string, value: string) {
    setFacts((f) => ({ ...f, [name]: value }));
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending("drafting");
    const response = await fetch("/api/letters/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, facts }),
    });
    setPending("idle");
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      setError(body?.error ?? "The draft didn't come back. Please try again.");
      return;
    }
    const body = await response.json();
    setDraft(body.draft);
  }

  async function handleSave() {
    if (!draft?.trim()) return;
    setError(null);
    setPending("saving");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPending("idle");
      setError("Your session expired. Please sign in again.");
      return;
    }
    const { data, error: insertError } = await supabase
      .from("letters")
      .insert({ user_id: user.id, type, content: draft.trim() })
      .select("id")
      .single();
    setPending("idle");
    if (insertError || !data) {
      setError("The letter didn't save. Please try again.");
      return;
    }
    router.push(`/letters/${data.id}`);
    router.refresh();
  }

  if (draft !== null) {
    return (
      <div className="flex flex-col gap-4">
        <AiDisclaimer />
        <Field
          label="Review your letter"
          htmlFor="letter-draft"
          hint="This is a draft — read every line, fix anything in [BRACKETS], and make it yours. Nothing is sent anywhere; you download and deliver it yourself."
        >
          <Textarea
            id="letter-draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="min-h-[28rem] font-mono text-sm"
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleSave} disabled={pending !== "idle"}>
            {pending === "saving" ? "Saving" : "Save letter"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => setDraft(null)}
            disabled={pending !== "idle"}
          >
            Back to details
          </Button>
        </div>
        {error ? <ErrorNote>{error}</ErrorNote> : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleGenerate} className="flex flex-col gap-5">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      {template.fields.map((field) =>
        field.multiline ? (
          <Field key={field.name} label={field.label} htmlFor={field.name} hint={field.hint}>
            <Textarea
              id={field.name}
              required={field.required}
              maxLength={6000}
              value={facts[field.name] ?? ""}
              onChange={(e) => setFact(field.name, e.target.value)}
            />
          </Field>
        ) : (
          <Field key={field.name} label={field.label} htmlFor={field.name} hint={field.hint}>
            <Input
              id={field.name}
              required={field.required}
              maxLength={300}
              value={facts[field.name] ?? ""}
              onChange={(e) => setFact(field.name, e.target.value)}
            />
          </Field>
        )
      )}
      <Button type="submit" disabled={pending !== "idle"}>
        {pending === "drafting" ? "Drafting your letter" : "Draft the letter"}
      </Button>
      <p className="text-sm text-ink-soft">
        Recal writes a first draft from these facts. You&apos;ll review and
        edit it before anything is saved or exported.
      </p>
    </form>
  );
}
