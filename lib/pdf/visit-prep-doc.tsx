import type { ReactElement } from "react";
import {
  Document,
  Page,
  Text,
  View,
  renderToBuffer,
  type DocumentProps,
} from "@react-pdf/renderer";
import type { VisitPrepData } from "@/lib/visit-prep";
import { formatDate, formatDateTime } from "@/lib/format";
import { pdfStyles as s } from "./styles";

const PRIORITY_LABEL = {
  ask_soon: "Ask soon",
  pattern: "Pattern in my log",
  worth_asking: "Worth asking",
} as const;

export async function renderVisitPrepPdf(props: {
  data: VisitPrepData;
  firstName: string | null;
  generatedAt: string;
}): Promise<Buffer> {
  // React 19's element type doesn't line up with react-pdf's DocumentProps;
  // the runtime shape is correct.
  return renderToBuffer(
    (<VisitPrepDocument {...props} />) as unknown as ReactElement<DocumentProps>
  );
}

export function VisitPrepDocument({
  data,
  firstName,
  generatedAt,
}: {
  data: VisitPrepData;
  firstName: string | null;
  generatedAt: string;
}) {
  const rangeLabel = data.since
    ? `${formatDate(data.since)} to ${formatDate(generatedAt)}`
    : `Complete log through ${formatDate(generatedAt)}`;

  return (
    <Document
      title="Visit preparation"
      author="Recal"
      subject="Patient-prepared visit summary"
    >
      <Page size="A4" style={s.page}>
        <Text style={s.headerBrand}>Prepared with Recal</Text>
        <Text style={s.title}>Visit Preparation</Text>
        <Text style={s.subtitle}>
          {firstName ? `Prepared by ${firstName} · ` : ""}
          Covering {rangeLabel} · Generated {formatDateTime(generatedAt)}
        </Text>

        {data.questions.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Questions for this visit</Text>
            {data.questions.map((q, i) => (
              <View key={i} style={s.question}>
                <Text style={s.label}>{PRIORITY_LABEL[q.priority]}</Text>
                <Text>
                  {i + 1}. {q.question}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.symptomCounts.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Symptom summary for this period</Text>
            {data.symptomCounts.map((sc, i) => (
              <View key={i} style={s.row}>
                <Text style={s.cellMain}>{sc.symptom}</Text>
                <Text style={s.cellTime}>
                  {sc.count} {sc.count === 1 ? "entry" : "entries"}
                </Text>
                <Text style={s.cellSeverity}>max {sc.maxSeverity}/10</Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.entries.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>
              Symptom timeline (server-timestamped when logged)
            </Text>
            {data.entries.map((entry, i) => (
              <View key={i} style={s.row} wrap={false}>
                <Text style={s.cellTime}>{formatDateTime(entry.created_at)}</Text>
                <View style={s.cellMain}>
                  <Text>
                    {entry.symptom}
                    {entry.body_location ? ` — ${entry.body_location}` : ""}
                  </Text>
                  {entry.duration ? (
                    <Text style={[s.muted, s.small]}>Duration: {entry.duration}</Text>
                  ) : null}
                  {entry.context ? (
                    <Text style={[s.muted, s.small]}>{entry.context}</Text>
                  ) : null}
                </View>
                <Text style={s.cellSeverity}>{entry.severity}/10</Text>
              </View>
            ))}
          </View>
        ) : null}

        {data.flags.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Open items from my records</Text>
            {data.flags.map((flag, i) => (
              <View key={i} style={{ marginBottom: 6 }} wrap={false}>
                <Text>{flag.observation}</Text>
                <Text style={[s.muted, s.small]}>
                  Source: {flag.source_file}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <Text style={s.footer} fixed>
          This document was prepared by the patient from their own symptom log
          and records. Log entries are timestamped by Recal&apos;s server at the
          moment of entry and cannot be edited afterward. Recal provides
          information to discuss with a care team; it is not medical advice,
          diagnosis, or treatment.
        </Text>
      </Page>
    </Document>
  );
}
