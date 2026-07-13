import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { EntryForm } from "./entry-form";

export const metadata: Metadata = { title: "Log a symptom" };

export default function NewEntryPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <PageHeader
        title="Log a symptom"
        lede="A sentence is enough. You can always log again as things change."
      />
      <EntryForm />
      <p className="text-sm text-ink-soft">
        Once saved, an entry can&apos;t be edited or backdated — the server
        stamps the time for you. If you need to correct something later, you
        can add a note to the entry. This is deliberate: a log that can&apos;t
        be rewritten carries more weight when you need it.
      </p>
    </div>
  );
}
