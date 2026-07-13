import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Wordmark />
      <h1 className="mt-8 text-xl font-semibold text-ink">Create your account</h1>
      <p className="mt-1 text-base text-ink-soft">
        A first name and an email. That is all we ask for — no health
        questions at signup.
      </p>
      <SignupForm />
      <p className="mt-8 text-base text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="text-crimson underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </main>
  );
}
