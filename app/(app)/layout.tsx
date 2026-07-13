import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Wordmark } from "@/components/logo";
import { NavLinks, SignOutButton } from "./nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-hairline bg-surface md:flex md:flex-col">
        <div className="px-5 py-5">
          <Wordmark href="/log" />
        </div>
        <nav aria-label="Main" className="flex-1 px-3">
          <NavLinks orientation="vertical" />
        </nav>
        <div className="border-t border-hairline px-3 py-3">
          <SignOutButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between border-b border-hairline bg-surface px-5 py-3 md:hidden">
        <Wordmark href="/log" />
        <SignOutButton />
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-5 py-6 pb-24 md:px-10 md:py-10 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-hairline bg-surface md:hidden"
      >
        <NavLinks orientation="horizontal" />
      </nav>
    </div>
  );
}
