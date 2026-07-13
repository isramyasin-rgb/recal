import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";

export const metadata: Metadata = { title: "Medical disclaimer" };

export default function DisclaimerPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[760px] flex-1 px-5 py-12 md:py-16">
        <p className="inline-block rounded-sm border border-flag-line bg-flag-tint px-2 py-0.5 text-sm text-flag-ink">
          Draft — pending attorney review. Not a final legal document.
        </p>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-ink">
          Medical disclaimer
        </h1>
        <section className="mt-8 space-y-4 text-base text-ink-soft">
          <p>
            Recal provides information to discuss with your care team. It is
            not medical advice, diagnosis, or treatment.
          </p>
          <p>
            Nothing in Recal — including plain-language translations of your
            records, flags, questions, visit documents, or letters — is a
            medical opinion. Recal does not diagnose conditions, recommend or
            discourage treatments or medications, or tell you to start or stop
            anything. Only a qualified clinician who can examine you and your
            full history can do that.
          </p>
          <p>
            AI-generated content can be incomplete or wrong. Always check what
            Recal shows you against your original documents, and bring
            questions to a licensed clinician.
          </p>
          <p>
            Never disregard professional medical advice, or delay seeking it,
            because of something you read in Recal. If you may be experiencing
            a medical emergency, call your local emergency number or go to the
            nearest emergency department now.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
