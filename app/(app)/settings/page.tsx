import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import { DeleteAccount, NameForm } from "./settings-forms";

export const metadata: Metadata = { title: "Settings" };

const FREE_TIER_ANALYSES_PER_MONTH = 2;

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [{ data: profile }, { count: usedThisMonth }] = await Promise.all([
    supabase.from("profiles").select("first_name, plan").eq("id", user!.id).maybeSingle(),
    supabase
      .from("analysis_events")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStart.toISOString()),
  ]);

  const plan = profile?.plan === "paid" ? "Paid" : "Free";

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
      <PageHeader title="Settings" />

      <section aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-lg font-semibold text-ink">
          Profile
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Signed in as {user!.email}. Your first name is all Recal asks for.
        </p>
        <div className="mt-3">
          <NameForm currentName={profile?.first_name ?? ""} />
        </div>
      </section>

      <section
        aria-labelledby="plan-heading"
        className="rounded-md border border-hairline bg-surface px-5 py-5"
      >
        <h2 id="plan-heading" className="text-lg font-semibold text-ink">
          Plan
        </h2>
        <dl className="mt-2 text-base text-ink">
          <div className="flex justify-between border-b border-hairline py-2">
            <dt className="text-ink-soft">Current plan</dt>
            <dd className="font-medium">{plan}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-ink-soft">Record analyses this month</dt>
            <dd className="font-medium">
              {usedThisMonth ?? 0}
              {profile?.plan === "paid" ? "" : ` of ${FREE_TIER_ANALYSES_PER_MONTH}`}
            </dd>
          </div>
        </dl>
        {profile?.plan !== "paid" ? (
          <p className="mt-2 text-sm text-ink-soft">
            The free plan includes {FREE_TIER_ANALYSES_PER_MONTH} record
            analyses each calendar month. Your symptom log, visit records, and
            letters are unlimited. A paid plan with unlimited analyses is
            coming; nothing you&apos;ve saved is ever held back.
          </p>
        ) : null}
      </section>

      <section aria-labelledby="export-heading">
        <h2 id="export-heading" className="text-lg font-semibold text-ink">
          Export your data
        </h2>
        <p className="mt-1 max-w-lg text-sm text-ink-soft">
          Download everything Recal holds about you as a single JSON file,
          including one-hour links to your uploaded files. Visit records and
          letters can also be downloaded as PDFs from their own pages.
        </p>
        <a
          href="/api/export"
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-md border border-hairline-strong bg-surface px-5 text-base font-medium text-ink transition-colors duration-150 hover:border-ink-faint"
        >
          Download my data (JSON)
        </a>
      </section>

      <section
        aria-labelledby="delete-heading"
        className="rounded-md border border-critical-line bg-surface px-5 py-5"
      >
        <h2 id="delete-heading" className="text-lg font-semibold text-critical-ink">
          Delete account
        </h2>
        <p className="mt-1 max-w-lg text-sm text-ink-soft">
          This permanently deletes your account, every record, every log
          entry, every visit and letter, and every uploaded file. True
          deletion — no soft-delete, no recovery window. Consider exporting
          your data first.
        </p>
        <div className="mt-3">
          <DeleteAccount />
        </div>
      </section>
    </div>
  );
}
