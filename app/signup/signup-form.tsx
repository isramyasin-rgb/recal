"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Field, Input, OkNote } from "@/components/ui";

export function SignupForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
      },
    });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    // If email confirmation is disabled in Supabase, a session exists now.
    if (data.session) {
      router.push("/onboarding");
      router.refresh();
      return;
    }
    setConfirmSent(true);
  }

  if (confirmSent) {
    return (
      <div className="mt-6">
        <OkNote>
          Check your email. We sent a confirmation link to {email}. Once you
          confirm, you&apos;ll land right back here, signed in.
        </OkNote>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
      <Field label="First name" htmlFor="first-name">
        <Input
          id="first-name"
          autoComplete="given-name"
          required
          maxLength={80}
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        hint="At least 8 characters."
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? "One moment" : "Create account"}
      </Button>
    </form>
  );
}
