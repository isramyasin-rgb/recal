"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Field, Input, Textarea } from "@/components/ui";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export function EntryForm() {
  const router = useRouter();
  const [symptom, setSymptom] = useState("");
  const [severity, setSeverity] = useState(5);
  const [bodyLocation, setBodyLocation] = useState("");
  const [duration, setDuration] = useState("");
  const [context, setContext] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (photo && photo.size > MAX_PHOTO_BYTES) {
      setError("That photo is over 10 MB. A smaller photo or a screenshot works fine.");
      return;
    }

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

    let photoPath: string | null = null;
    if (photo) {
      const ext = photo.name.split(".").pop()?.toLowerCase() || "jpg";
      photoPath = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("symptom-photos")
        .upload(photoPath, photo, { contentType: photo.type || undefined });
      if (uploadError) {
        setPending(false);
        setError("The photo didn't upload. You can try again, or save the entry without it.");
        return;
      }
    }

    const { error: insertError } = await supabase.from("symptom_entries").insert({
      user_id: user.id,
      symptom: symptom.trim(),
      severity,
      body_location: bodyLocation.trim() || null,
      duration: duration.trim() || null,
      context: context.trim() || null,
      photo_path: photoPath,
    });

    setPending(false);
    if (insertError) {
      setError("The entry didn't save. Please try again — nothing was recorded.");
      return;
    }
    router.push("/log");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error ? <ErrorNote>{error}</ErrorNote> : null}

      <Field label="What are you feeling?" htmlFor="symptom" hint="Short name, e.g. “Chest pain” or “Migraine”. Reusing the same name keeps your timeline filterable.">
        <Input
          id="symptom"
          required
          maxLength={120}
          value={symptom}
          onChange={(e) => setSymptom(e.target.value)}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="severity" className="text-base font-medium text-ink">
          How severe, right now? <span className="font-semibold">{severity}/10</span>
        </label>
        <input
          id="severity"
          type="range"
          min={1}
          max={10}
          step={1}
          value={severity}
          onChange={(e) => setSeverity(Number(e.target.value))}
          className="h-11 w-full accent-[var(--crimson)]"
          aria-valuetext={`${severity} out of 10`}
        />
        <div className="flex justify-between text-sm text-ink-faint">
          <span>1 — noticeable</span>
          <span>10 — worst imaginable</span>
        </div>
      </div>

      <Field label="Where on your body?" htmlFor="body-location" hint="Optional. E.g. “left lower abdomen”, “behind right eye”.">
        <Input
          id="body-location"
          maxLength={120}
          value={bodyLocation}
          onChange={(e) => setBodyLocation(e.target.value)}
        />
      </Field>

      <Field label="How long has it lasted?" htmlFor="duration" hint="Optional. E.g. “about 2 hours”, “comes and goes since Tuesday”.">
        <Input
          id="duration"
          maxLength={120}
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </Field>

      <Field label="What was happening?" htmlFor="context" hint="Optional. What you were doing, what you took, what made it better or worse.">
        <Textarea
          id="context"
          maxLength={2000}
          value={context}
          onChange={(e) => setContext(e.target.value)}
        />
      </Field>

      <Field label="Photo" htmlFor="photo" hint="Optional. Visible symptoms — a rash, swelling — are worth photographing.">
        <input
          id="photo"
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
          className="block w-full text-base text-ink-soft file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-hairline-strong file:bg-surface file:px-4 file:text-base file:font-medium file:text-ink"
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving" : "Save entry"}
      </Button>
    </form>
  );
}
