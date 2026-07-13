import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";

export const metadata: Metadata = { title: "Privacy and data handling" };

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 py-12 md:py-16">
        <p className="inline-block rounded-sm border border-flag-line bg-flag-tint px-2 py-0.5 text-sm text-flag-ink">
          Draft — pending attorney review. Not a final legal document.
        </p>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">
          Privacy and data handling
        </h1>
        <p className="mt-3 text-base text-ink-soft">
          The plain-English version first. The practices below are how the
          product is built, not aspirations.
        </p>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">What we store</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>Your first name, email, and password (the password as a hash we cannot read).</li>
            <li>The record files you upload and the analyses generated from them.</li>
            <li>Your symptom entries, visit summaries, and letters.</li>
            <li>
              A count of when you ran analyses (timestamps only), used to
              enforce the free tier. It contains no health information.
            </li>
          </ul>
          <p className="mt-3 text-base text-ink-soft">
            That is the whole list. There is no health questionnaire, no
            demographic profiling, and nothing collected &quot;for later.&quot;
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">Who can see it</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>
              You. Access rules are enforced in the database itself (row-level
              security), so your data is only ever returned to your signed-in
              account.
            </li>
            <li>
              Our infrastructure providers process data to run the service:
              Supabase (database, authentication, and file storage) and
              Anthropic (the AI model that reads a record when you ask for an
              analysis). We send Anthropic only the files you submit for
              analysis, through our servers.
            </li>
            <li>
              No advertisers, no data brokers, no analytics on the content of
              your health data, and no third-party trackers on signed-in pages.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">Deletion is real</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>
              Deleting a record removes the file from storage and the analysis
              from the database. There is no soft-delete and no recycle bin.
            </li>
            <li>
              Deleting your account removes your account and every row and file
              associated with it, permanently.
            </li>
            <li>Both live in Settings and take two taps.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">A note on HIPAA</h2>
          <p className="mt-3 text-base text-ink-soft">
            HIPAA applies to health-care providers, insurers, and their
            business associates. Recal is a tool you use for yourself, so your
            use of Recal is generally not covered by HIPAA — which is exactly
            why we spell out our practices here instead of pointing at a
            statute. We make no compliance claims we do not hold.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
