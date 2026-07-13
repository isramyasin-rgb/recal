import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";

export const metadata: Metadata = { title: "How Recal flags work" };

export default function MethodologyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 py-12 md:py-16">
        <h1 className="font-serif text-2xl font-semibold text-ink">
          How Recal flags work
        </h1>
        <p className="mt-3 text-base text-ink-soft">
          Written in plain language, because you should not need a manual to
          understand the tool that explains your records.
        </p>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">What happens to a record you upload</h2>
          <div className="mt-3 space-y-4 text-base text-ink-soft">
            <p>
              When you upload a record, it is stored in your private storage
              space — readable only by your account — and sent once to a large
              language model (Anthropic&apos;s Claude) with instructions we
              publish in outline below. The model reads the document and
              returns three things: a section-by-section plain-language
              translation, a list of items that may be worth asking about, and
              a list of notable phrases in how the chart describes you.
            </p>
            <p>
              We validate the response on our servers before showing it. If it
              does not follow the required structure, we retry once and then
              show an error rather than showing something unreliable.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">What we check</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>
              Results and values the document itself marks as outside a
              reference range, and follow-ups the document mentions but does
              not resolve.
            </li>
            <li>
              Gaps a patient often cannot see: an ordered test with no result,
              a referral with no appointment, a symptom recorded without a
              follow-up plan.
            </li>
            <li>
              Chart language with documented consequences for future care —
              phrases like &quot;non-compliant,&quot; &quot;drug-seeking,&quot;
              or &quot;patient claims&quot; — explained neutrally, with the
              option to request an amendment.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">Where each flag comes from</h2>
          <div className="mt-3 space-y-4 text-base text-ink-soft">
            <p>
              Every flag shows the exact line of your record it refers to, so
              you can verify it against the document yourself. When a flag
              rests on a published reference — a guideline, a reference range,
              a federal right — it names that source. You should never have to
              take Recal&apos;s word for anything.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">What we do not do</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>We do not diagnose, and we never state that something is wrong.</li>
            <li>We do not recommend medications, doses, or treatments.</li>
            <li>We never tell you to start or stop anything.</li>
            <li>
              Every flag is phrased as a question to bring to a clinician,
              because your clinician — not software — is the right person to
              interpret your care.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-ink">Known limitations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-soft">
            <li>
              Language models make mistakes. A flag is a prompt for a
              conversation, not a finding. Check the quoted line against your
              document, and weigh every flag with your care team.
            </li>
            <li>
              Recal reads only what you upload. It cannot see your full
              history, and a missing page can change the picture.
            </li>
            <li>
              Poor scans and handwriting reduce accuracy. If the model cannot
              read something, the translation will say so rather than guess.
            </li>
            <li>
              Recal is built around U.S. records and U.S. patient rights
              (HIPAA). Records from other systems may be translated less
              reliably, and the letter templates may not apply.
            </li>
          </ul>
        </section>

        <section className="mt-10 border-t border-hairline pt-6">
          <p className="text-base text-ink-soft">
            Recal provides information to discuss with your care team. It is
            not medical advice, diagnosis, or treatment.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
