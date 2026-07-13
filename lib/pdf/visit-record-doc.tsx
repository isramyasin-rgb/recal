import type { ReactElement } from "react";
import {
  Document,
  Page,
  Text,
  View,
  renderToBuffer,
  type DocumentProps,
} from "@react-pdf/renderer";
import type { VisitSummary } from "@/lib/types";
import { formatDateOnly, formatDateTime } from "@/lib/format";
import { pdfStyles as s } from "./styles";

export async function renderVisitRecordPdf(props: {
  visit: VisitSummary;
  firstName: string | null;
  generatedAt: string;
}): Promise<Buffer> {
  return renderToBuffer(
    (<VisitRecordDocument {...props} />) as unknown as ReactElement<DocumentProps>
  );
}

function Section({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <View style={s.section} wrap={false}>
      <Text style={s.sectionTitle}>{label}</Text>
      <Text>{value}</Text>
    </View>
  );
}

export function VisitRecordDocument({
  visit,
  firstName,
  generatedAt,
}: {
  visit: VisitSummary;
  firstName: string | null;
  generatedAt: string;
}) {
  return (
    <Document title="Patient Visit Record" author="Recal">
      <Page size="A4" style={s.page}>
        <Text style={s.headerBrand}>Prepared with Recal</Text>
        <Text style={s.title}>Patient Visit Record</Text>
        <Text style={s.subtitle}>
          Visit date: {formatDateOnly(visit.visit_date)}
          {visit.facility ? ` · ${visit.facility}` : ""}
          {firstName ? ` · Recorded by ${firstName}` : ""}
        </Text>

        <Section label="Personnel spoken to" value={visit.spoken_to} />
        <Section label="Symptoms and concerns reported" value={visit.reported} />
        <Section label="Care requested" value={visit.requested} />
        <Section label="What was done / not done" value={visit.outcome} />

        <View style={s.section}>
          <Text style={s.sectionTitle}>Record integrity</Text>
          <Text>
            This account was entered by the patient on{" "}
            {formatDateTime(visit.created_at)} (server timestamp) and has not
            been edited since. This document was generated on{" "}
            {formatDateTime(generatedAt)}.
          </Text>
        </View>

        <Text style={s.footer} fixed>
          Patient-authored record of a healthcare visit, prepared with Recal.
          Statements reflect the patient&apos;s account. Recal provides
          information tools; it is not medical advice, diagnosis, or treatment.
        </Text>
      </Page>
    </Document>
  );
}
