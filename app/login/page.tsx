import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Wordmark />
      <h1 className="mt-8 text-xl font-semibold text-ink">Sign in</h1>
      <p className="mt-1 text-base text-ink-soft">
        Welcome back. Your records are where you left them.
      </p>
      {error === "link" ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-critical-line bg-critical-tint px-4 py-3 text-base text-critical-ink"
        >
          That sign-in link didn&apos;t work — it may have expired or already
          been used. Request a fresh one below.
        </p>
      ) : null}
      <LoginForm next={next ?? "/log"} />
      <p className="mt-8 text-base text-ink-soft">
        New here?{" "}
        <Link href="/signup" className="text-crimson underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </main>
  );
}
