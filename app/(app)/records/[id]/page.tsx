import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { RecordRow } from "@/lib/types";
import { AiDisclaimer, ButtonLink } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { DeleteRecordButton, ReanalyzeButton } from "./record-actions";

export const metadata: Metadata = { title: "Record analysis" };

const URGENCY_LABEL = {
  worth_asking: "Worth asking about",
  ask_soon: "Ask soon",
} as const;

export default async function RecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: record } = await supabase
    .from("records")
    .select("*")
    .eq("id", id)
    .maybeSingle<RecordRow>();
  if (!record) notFound();

  const analysis = record.analysis_json;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <nav aria-label="Breadcrumb">
        <Link
          href="/records"
          className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          Back to records
        </Link>
      </nav>

      <header className="border-b border-hairline pb-5">
        <h1 className="text-xl font-semibold text-ink">
          {record.file_names.join(", ")}
        </h1>
        <p className="mt-1 text-base text-ink-soft">
          Uploaded {formatDateTime(record.uploaded_at)}
        </p>
      </header>

      <AiDisclaimer />

      {!analysis ? (
        <section className="rounded-md border border-hairline bg-surface px-5 py-6">
          <h2 className="text-lg font-semibold text-ink">
            {record.analysis_error
              ? "The analysis didn't complete"
              : "Not analyzed yet"}
          </h2>
          <p className="mt-2 max-w-xl text-base text-ink-soft">
            {record.analysis_error
              ? "Nothing is wrong with your file — the analysis just didn't come back in a usable form. You can try again below."
              : "This record was uploaded but hasn't been analyzed. Run the analysis when you're ready."}
          </p>
          <div className="mt-4">
            <ReanalyzeButton recordId={record.id} />
          </div>
        </section>
      ) : !analysis.is_medical_record ? (
        <section className="rounded-md border border-hairline bg-surface px-5 py-6">
          <h2 className="text-lg font-semibold text-ink">
            This doesn&apos;t look like a medical record
          </h2>
          <p className="mt-2 max-w-xl text-base text-ink-soft">
            {analysis.not_medical_record_note ??
              "The file you uploaded doesn't appear to be a medical record. If you meant to upload something else, head back and try again."}
          </p>
        </section>
      ) : (
        <>
          {/* Summary */}
          <section aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="text-lg font-semibold text-ink">
              In short
            </h2>
            <p className="mt-2 text-base text-ink">{analysis.summary}</p>
            {analysis.not_medical_record_note ? (
              <p className="mt-2 text-sm text-ink-soft">
                {analysis.not_medical_record_note}
              </p>
            ) : null}
          </section>

          {/* Plain-language translation */}
          <section aria-labelledby="translation-heading">
            <h2
              id="translation-heading"
              className="text-lg font-semibold text-ink"
            >
              What this record says, in plain language
            </h2>
            <dl className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
              {analysis.translation.map((item, i) => (
                <div key={i} className="px-4 py-4">
                  <dt className="text-sm font-semibold uppercase tracking-wide text-ink-faint">
                    {item.section}
                  </dt>
                  <dd className="mt-1 text-base text-ink">
                    {item.plain_language}
                  </dd>
                  {item.basis_quote ? (
                    <dd className="mt-2 border-l-2 border-hairline-strong pl-3 text-sm text-ink-soft">
                      From your record: “{item.basis_quote}”
                    </dd>
                  ) : null}
                </div>
              ))}
            </dl>
          </section>

          {/* Flags */}
          <section aria-labelledby="flags-heading">
            <h2 id="flags-heading" className="text-lg font-semibold text-ink">
              Worth discussing with your care team
            </h2>
            {analysis.flags.length === 0 ? (
              <p className="mt-2 text-base text-ink-soft">
                Recal didn&apos;t find anything in this record that needs a
                specific question. If something still feels off to you, trust
                that — your own sense of your body is worth raising with your
                clinician.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                {analysis.flags.map((flag, i) => (
                  <li
                    key={i}
                    className="rounded-md border border-flag-line bg-flag-tint px-4 py-4"
                  >
                    <p className="text-sm font-semibold uppercase tracking-wide text-flag-ink">
                      {URGENCY_LABEL[flag.urgency]}
                    </p>
                    <p className="mt-1 text-base font-medium text-ink">
                      {flag.observation}
                    </p>
                    <p className="mt-1 text-base text-ink-soft">
                      {flag.why_it_matters}
                    </p>
                    <p className="mt-3 rounded-md border border-hairline bg-surface px-3 py-2 text-base text-ink">
                      <span className="font-medium">Ask your clinician:</span>{" "}
                      {flag.question_to_ask}
                    </p>
                    {flag.basis_quote ? (
                      <p className="mt-2 border-l-2 border-flag-line pl-3 text-sm text-ink-soft">
                        From your record: “{flag.basis_quote}”
                      </p>
                    ) : null}
                    {flag.reference_note ? (
                      <p className="mt-2 text-sm text-ink-soft">
                        Reference: {flag.reference_note}
                        {flag.reference_url ? (
                          <>
                            {" — "}
                            <a
                              href={flag.reference_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="break-all text-crimson underline underline-offset-4"
                            >
                              {flag.reference_url}
                            </a>
                          </>
                        ) : null}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Chart language */}
          <section aria-labelledby="chart-language-heading">
            <h2
              id="chart-language-heading"
              className="text-lg font-semibold text-ink"
            >
              How your chart describes you
            </h2>
            {analysis.chart_language.length === 0 ? (
              <p className="mt-2 text-base text-ink-soft">
                Recal didn&apos;t find any notable descriptive language in this
                record.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm text-ink-soft">
                  The words in a chart follow you: future clinicians read them
                  before they meet you. These phrases stood out. If any are
                  inaccurate, you have a federal right to request an amendment.
                </p>
                <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
                  {analysis.chart_language.map((item, i) => (
                    <li key={i} className="px-4 py-4">
                      <p className="text-base font-medium text-ink">
                        “{item.phrase_found}”
                      </p>
                      <p className="mt-0.5 text-sm text-ink-faint">{item.where}</p>
                      <p className="mt-1 text-base text-ink-soft">
                        {item.what_it_can_mean}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <ButtonLink
                    href={`/letters/new?type=chart_amendment&record=${record.id}`}
                    variant="secondary"
                  >
                    Draft a chart amendment request
                  </ButtonLink>
                </div>
              </>
            )}
          </section>

          <AiDisclaimer />
        </>
      )}

      <section className="border-t border-hairline pt-5">
        <DeleteRecordButton recordId={record.id} filePaths={record.file_paths} />
        <p className="mt-2 text-sm text-ink-faint">
          Deleting removes the files and this analysis permanently. There is no
          undo and no recycle bin — deleted means deleted.
        </p>
      </section>
    </div>
  );
}
