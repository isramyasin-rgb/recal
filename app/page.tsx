import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site";
import { ButtonLink } from "@/components/ui";

const EVIDENCE = [
  {
    stat: "An estimated 795,000 Americans die or are permanently disabled each year because of diagnostic error.",
    ref: 1,
  },
  {
    stat: "In a 2016 study, half of white medical students and residents endorsed at least one false belief about biological differences between Black and white patients — and those who did rated Black patients' pain as lower.",
    ref: 2,
  },
  {
    stat: "In a study of emergency department patients with acute abdominal pain, women were less likely than men to receive any pain medication, and waited longer for it.",
    ref: 3,
  },
  {
    stat: "Black patients had 2.54 times the odds of having at least one negative descriptor — words like \"non-compliant\" or \"agitated\" — written in their electronic health record history notes.",
    ref: 4,
  },
];

const SOURCES = [
  {
    id: 1,
    citation:
      "Newman-Toker DE, et al. Burden of serious harms from diagnostic error in the USA. BMJ Quality & Safety. 2024;33(2):109–120.",
    url: "https://qualitysafety.bmj.com/content/33/2/109",
  },
  {
    id: 2,
    citation:
      "Hoffman KM, Trawalter S, Axt JR, Oliver MN. Racial bias in pain assessment and treatment recommendations, and false beliefs about biological differences between blacks and whites. PNAS. 2016;113(16):4296–4301.",
    url: "https://www.pnas.org/doi/10.1073/pnas.1516047113",
  },
  {
    id: 3,
    citation:
      "Chen EH, et al. Gender disparity in analgesic treatment of emergency department patients with acute abdominal pain. Academic Emergency Medicine. 2008;15(5):414–418.",
    url: "https://pubmed.ncbi.nlm.nih.gov/18439195/",
  },
  {
    id: 4,
    citation:
      "Sun M, Oliwa T, Peek ME, Tung EL. Negative patient descriptors: documenting racial bias in the electronic health record. Health Affairs. 2022;41(2):203–211.",
    url: "https://www.healthaffairs.org/doi/10.1377/hlthaff.2021.01423",
  },
  {
    id: 5,
    citation:
      "U.S. Department of Health and Human Services. Individuals' right under HIPAA to access their health information, 45 CFR § 164.524.",
    url: "https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/access/index.html",
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Opening statement */}
        <section className="mx-auto w-full max-w-[1100px] px-5 py-14 md:px-10 md:py-20">
          <div className="max-w-3xl">
            <h1 className="font-serif text-2xl font-semibold text-ink">
              When your pain is dismissed, documentation is leverage.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-ink-soft">
              Recal helps you read your own medical records in plain language,
              log symptoms with timestamps as they happen, and put every visit
              in writing. Not a diagnosis — a paper trail.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href="/signup">Create a free account</ButtonLink>
              <Link
                href="/methodology"
                className="inline-flex min-h-11 items-center text-base text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                Read how Recal works
              </Link>
            </div>
          </div>
        </section>

        {/* What Recal does */}
        <section
          aria-labelledby="what-recal-does"
          className="border-t border-hairline bg-surface"
        >
          <div className="mx-auto w-full max-w-[1100px] px-5 py-12 md:px-10 md:py-16">
            <h2 id="what-recal-does" className="text-xl font-semibold text-ink">
              What Recal does
            </h2>
            <ol className="mt-8 max-w-3xl">
              <li className="border-t border-hairline py-6">
                <div className="flex gap-5">
                  <span className="text-sm font-medium text-crimson">01</span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">
                      Understand your records
                    </h3>
                    <p className="mt-1 text-base text-ink-soft">
                      Upload a portal PDF or a photo of discharge papers. Recal
                      translates it section by section into everyday words, and
                      flags items that may be worth a question — each flag
                      phrased as something to ask your clinician, with the line
                      from your record it refers to.
                    </p>
                  </div>
                </div>
              </li>
              <li className="border-t border-hairline py-6">
                <div className="flex gap-5">
                  <span className="text-sm font-medium text-crimson">02</span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">
                      Document as it happens
                    </h3>
                    <p className="mt-1 text-base text-ink-soft">
                      Log a symptom in under a minute. Every entry is
                      timestamped by the server and can never be edited after
                      the fact — corrections are appended, not rewritten. A
                      contemporaneous log is harder to dismiss than a memory.
                    </p>
                  </div>
                </div>
              </li>
              <li className="border-t border-hairline py-6">
                <div className="flex gap-5">
                  <span className="text-sm font-medium text-crimson">03</span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">
                      Follow through in writing
                    </h3>
                    <p className="mt-1 text-base text-ink-soft">
                      Walk into appointments with a one-page visit prep. Walk
                      out and record what was reported, requested, and done.
                      Generate records requests and chart amendment letters
                      under rights you already hold in federal law.
                      <sup>
                        <a href="#sources" className="text-crimson">
                          5
                        </a>
                      </sup>
                    </p>
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* Evidence */}
        <section aria-labelledby="why-it-matters" className="border-t border-hairline">
          <div className="mx-auto w-full max-w-[1100px] px-5 py-12 md:px-10 md:py-16">
            <h2 id="why-it-matters" className="text-xl font-semibold text-ink">
              Why documentation matters
            </h2>
            <p className="mt-2 max-w-2xl text-base text-ink-soft">
              Dismissal in clinical settings is measured, not anecdotal. Every
              number below links to its primary source.
            </p>
            <ul className="mt-8 max-w-3xl">
              {EVIDENCE.map((item) => (
                <li
                  key={item.ref}
                  className="border-t border-hairline py-5 text-base text-ink"
                >
                  {item.stat}
                  <sup>
                    <a href="#sources" className="ml-0.5 text-crimson">
                      {item.ref}
                    </a>
                  </sup>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What Recal does not do */}
        <section
          aria-labelledby="what-recal-does-not-do"
          className="border-t border-hairline bg-surface"
        >
          <div className="mx-auto w-full max-w-[1100px] px-5 py-12 md:px-10 md:py-16">
            <h2
              id="what-recal-does-not-do"
              className="text-xl font-semibold text-ink"
            >
              What Recal does not do
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base text-ink-soft">
              <p>
                Recal does not diagnose, treat, or prescribe. It never tells
                you that something is wrong — only what may be worth discussing
                with your care team, and how to raise it.
              </p>
              <p>
                Recal provides information to discuss with your care team. It
                is not medical advice, diagnosis, or treatment. If something in
                your records suggests an urgent problem, Recal will say so
                calmly and point you to your care team or emergency services —
                it will never tell you to start, stop, or change anything on
                your own.
              </p>
            </div>
          </div>
        </section>

        {/* Sources */}
        <section
          id="sources"
          aria-labelledby="sources-heading"
          className="border-t border-hairline"
        >
          <div className="mx-auto w-full max-w-[1100px] px-5 py-12 md:px-10">
            <h2 id="sources-heading" className="text-lg font-semibold text-ink">
              Sources
            </h2>
            <ol className="mt-4 max-w-3xl space-y-3">
              {SOURCES.map((s) => (
                <li key={s.id} className="flex gap-3 text-sm text-ink-soft">
                  <span className="shrink-0 text-crimson">{s.id}.</span>
                  <span>
                    {s.citation}{" "}
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-crimson underline underline-offset-4"
                    >
                      {s.url}
                    </a>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
