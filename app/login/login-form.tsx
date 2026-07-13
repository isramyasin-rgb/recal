"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, ErrorNote, Field, Input, OkNote } from "@/components/ui";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const supabase = createClient();

    if (mode === "password") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setPending(false);
      if (error) {
        setError(
          error.message === "Invalid login credentials"
            ? "That email and password don't match. You can try again, or use an email link instead."
            : error.message
        );
        return;
      }
      router.push(next);
      router.refresh();
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });
      setPending(false);
      if (error) {
        setError(error.message);
        return;
      }
      setMagicSent(true);
    }
  }

  if (magicSent) {
    return (
      <div className="mt-6">
        <OkNote>
          Check your email. We sent a sign-in link to {email}. It works once
          and expires after a short while.
        </OkNote>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {error ? <ErrorNote>{error}</ErrorNote> : null}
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
      {mode === "password" ? (
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending
          ? "One moment"
          : mode === "password"
            ? "Sign in"
            : "Email me a sign-in link"}
      </Button>
      <button
        type="button"
        className="min-h-11 text-base text-crimson underline underline-offset-4"
        onClick={() => {
          setMode(mode === "password" ? "magic" : "password");
          setError(null);
        }}
      >
        {mode === "password"
          ? "Use an email link instead"
          : "Use a password instead"}
      </button>
    </form>
  );
}
