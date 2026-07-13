import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { VisitForm } from "./visit-form";

export const metadata: Metadata = { title: "Record a visit" };

export default function NewVisitPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <PageHeader
        title="Record a visit"
        lede="Plain facts, in your own words. You can be brief — a few honest sentences beat a perfect essay."
      />
      <VisitForm />
    </div>
  );
}
