import PdfDocumentPage from "@/components/PdfDocumentPage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Research document" };

export default function ResearchDocumentPage() {
  return <PdfDocumentPage kind="research" />;
}
