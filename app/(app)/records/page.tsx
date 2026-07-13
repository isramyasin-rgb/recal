import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { RecordRow } from "@/lib/types";
import { PageHeader } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { UploadForm } from "./upload-form";

export const metadata: Metadata = { title: "Records" };

export default async function RecordsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("records")
    .select("id, file_names, uploaded_at, analysis_json, analysis_error")
    .order("uploaded_at", { ascending: false })
    .limit(100);
  const records = (data ?? []) as Pick<
    RecordRow,
    "id" | "file_names" | "uploaded_at" | "analysis_json" | "analysis_error"
  >[];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Records"
        lede="Upload a medical record and Recal will translate it into plain language, flag what may be worth asking about, and show you how your chart describes you."
      />

      <UploadForm />

      {records.length === 0 ? (
        <section className="rounded-md border border-hairline bg-surface px-5 py-6">
          <h2 className="text-lg font-semibold text-ink">
            Where to find your records
          </h2>
          <p className="mt-1 max-w-xl text-base text-ink-soft">
            You have a federal right to your own medical records. Most clinics
            and hospitals put them in a patient portal (MyChart,
            FollowMyHealth, and similar). To download one:
          </p>
          <ol className="mt-4 max-w-xl space-y-3 text-base text-ink-soft">
            <li className="flex gap-3">
              <span className="font-medium text-crimson">1.</span>
              <span>
                Sign in to your patient portal and look for “Medical records,”
                “Health record,” “Test results,” or “Document center.”
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-medium text-crimson">2.</span>
              <span>
                Choose “Download” or “Export” — a PDF is ideal. A visit
                summary, lab report, or discharge paper all work.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-medium text-crimson">3.</span>
              <span>
                Upload the file here. Photos work too — if all you have is
                paper, take a clear, well-lit picture of each page.
              </span>
            </li>
          </ol>
          <p className="mt-4 max-w-xl text-sm text-ink-soft">
            No portal? You can request records directly from any provider —
            once you&apos;ve had a visit, Recal can draft that request letter
            for you from the Visits section.
          </p>
        </section>
      ) : (
        <section aria-labelledby="history">
          <h2 id="history" className="text-lg font-semibold text-ink">
            Your analyses
          </h2>
          <ul className="mt-3 divide-y divide-hairline rounded-md border border-hairline bg-surface">
            {records.map((record) => (
              <li key={record.id}>
                <Link
                  href={`/records/${record.id}`}
                  className="flex min-h-14 flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-paper"
                >
                  <span className="font-medium text-ink">
                    {record.file_names.join(", ")}
                  </span>
                  <span className="text-sm text-ink-faint">
                    {formatDateTime(record.uploaded_at)}
                  </span>
                  <span className="ml-auto text-sm">
                    {record.analysis_json ? (
                      <span className="text-ok-ink">Analyzed</span>
                    ) : record.analysis_error ? (
                      <span className="text-critical-ink">Analysis failed</span>
                    ) : (
                      <span className="text-ink-faint">Not analyzed yet</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
