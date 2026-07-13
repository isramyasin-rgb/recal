import type { ReactElement } from "react";
import {
  Document,
  Page,
  Text,
  renderToBuffer,
  type DocumentProps,
} from "@react-pdf/renderer";
import { pdfStyles as s } from "./styles";

export async function renderLetterPdf(props: {
  title: string;
  content: string;
}): Promise<Buffer> {
  return renderToBuffer(
    (<LetterDocument {...props} />) as unknown as ReactElement<DocumentProps>
  );
}

export function LetterDocument({ title, content }: { title: string; content: string }) {
  const paragraphs = content.split(/\n{2,}/);
  return (
    <Document title={title} author="Recal">
      <Page size="A4" style={[s.page, { fontSize: 11 }]}>
        {paragraphs.map((para, i) => (
          <Text key={i} style={{ marginBottom: 10 }}>
            {para}
          </Text>
        ))}
      </Page>
    </Document>
  );
}
