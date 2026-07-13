import { StyleSheet } from "@react-pdf/renderer";

/** Shared look for every Recal PDF: quiet, professional, printable. */
export const pdfStyles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.5,
    color: "#1a1a1a",
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 48,
  },
  headerBrand: {
    fontSize: 9,
    color: "#8e0e32",
    marginBottom: 2,
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 10,
    color: "#504e49",
    marginBottom: 16,
  },
  section: {
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    borderBottomWidth: 1,
    borderBottomColor: "#d4d0c8",
    paddingBottom: 3,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e2dd",
    paddingVertical: 4,
  },
  cellTime: { width: 130, color: "#504e49" },
  cellMain: { flex: 1 },
  cellSeverity: { width: 40, textAlign: "right" },
  label: {
    fontSize: 8,
    color: "#8a5300",
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  muted: { color: "#504e49" },
  small: { fontSize: 9 },
  question: {
    marginBottom: 6,
    paddingLeft: 10,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    fontSize: 8,
    color: "#6e6b64",
    borderTopWidth: 0.5,
    borderTopColor: "#d4d0c8",
    paddingTop: 6,
  },
});
