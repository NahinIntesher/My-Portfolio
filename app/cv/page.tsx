import PdfDocumentPage from "@/components/PdfDocumentPage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Curriculum Vitae" };

export default function CVPage() {
  return <PdfDocumentPage kind="cv" />;
}
