import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Wordmark />
      <h1 className="mt-8 text-xl font-semibold text-ink">Sign in</h1>
      <p className="mt-1 text-base text-ink-soft">
        Welcome back. Your records are where you left them.
      </p>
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
