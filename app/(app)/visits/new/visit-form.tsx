"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Field, Input, Textarea } from "@/components/ui";

export function VisitForm() {
  const router = useRouter();
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [facility, setFacility] = useState("");
  const [spokenTo, setSpokenTo] = useState("");
  const [reported, setReported] = useState("");
  const [requested, setRequested] = useState("");
  const [outcome, setOutcome] = useState("");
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
    const { data, error: insertError } = await supabase
      .from("visit_summaries")
      .insert({
        user_id: user.id,
        visit_date: visitDate,
        facility: facility.trim() || null,
        spoken_to: spokenTo.trim() || null,
        reported: reported.trim(),
        requested: requested.trim() || null,
        outcome: outcome.trim() || null,
      })
      .select("id")
      .single();
    setPending(false);
    if (insertError || !data) {
      setError("The visit didn't save. Please try again — nothing was recorded.");
      return;
    }
    router.push(`/visits/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error ? <ErrorNote>{error}</ErrorNote> : null}

      <Field label="Date of visit" htmlFor="visit-date">
        <Input
          id="visit-date"
          type="date"
          required
          value={visitDate}
          onChange={(e) => setVisitDate(e.target.value)}
        />
      </Field>

      <Field label="Where was it?" htmlFor="facility" hint="Clinic, hospital, or practice name. Optional but useful for letters.">
        <Input
          id="facility"
          maxLength={200}
          value={facility}
          onChange={(e) => setFacility(e.target.value)}
        />
      </Field>

      <Field label="Who did you speak to?" htmlFor="spoken-to" hint="Names and roles if you have them — “Dr. Osei”, “triage nurse, didn't catch the name”.">
        <Input
          id="spoken-to"
          maxLength={300}
          value={spokenTo}
          onChange={(e) => setSpokenTo(e.target.value)}
        />
      </Field>

      <Field label="What did you report?" htmlFor="reported" hint="The symptoms and concerns you raised, as you said them.">
        <Textarea
          id="reported"
          required
          maxLength={4000}
          value={reported}
          onChange={(e) => setReported(e.target.value)}
        />
      </Field>

      <Field label="What did you ask for?" htmlFor="requested" hint="Tests, referrals, pain relief, a second opinion — whatever you requested.">
        <Textarea
          id="requested"
          maxLength={4000}
          value={requested}
          onChange={(e) => setRequested(e.target.value)}
        />
      </Field>

      <Field label="What was done — and not done?" htmlFor="outcome" hint="What actually happened, including anything declined or deferred, and any reason given.">
        <Textarea
          id="outcome"
          maxLength={4000}
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving" : "Save visit record"}
      </Button>
    </form>
  );
}
