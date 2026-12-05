import Link from "next/link";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { getContentSnapshot } from "@/lib/content-store";
import { documentUrls } from "@/lib/pdf-links";

const documents = {
  cv: {
    title: "Curriculum Vitae",
    back: "/",
    backLabel: "Back to portfolio",
    downloadLabel: "Download CV",
    filename: "Nahin_Intesher_CV.pdf",
    field: "cvFile",
  },
  research: {
    title: "Research document",
    back: "/research",
    backLabel: "Back to research",
    downloadLabel: "Download PDF",
    filename: "Nahin_Intesher_Research.pdf",
    field: "researchFile",
  },
} as const;

export default async function PdfDocumentPage({ kind }: { kind: keyof typeof documents }) {
  const { revision, content: { profile } } = await getContentSnapshot();
  const { title, back, backLabel, downloadLabel, filename, field } = documents[kind];
  const { preview, download } = await documentUrls(profile[field], kind, revision);

  return (
    <section className="section">
      <div className="container">
        <Link href={back} className="back-link"><ArrowLeft size={17} aria-hidden /> {backLabel}</Link>
        <header className="detail-heading research-document-heading">
          <h1>{title}</h1>
          <div className="detail-actions">
            <a className="btn btn-solid" href={preview} target="_blank" rel="noopener noreferrer">
              Open PDF <ExternalLink size={17} aria-hidden />
            </a>
            <a className="btn btn-ghost" href={download} download={filename}>
              <Download size={17} aria-hidden /> {downloadLabel}
            </a>
          </div>
        </header>
        <object data={preview} type="application/pdf" aria-label={title + " preview"} className="research-document-preview">
          <div className="cv-preview-fallback"><a href={preview} target="_blank" rel="noopener noreferrer">Open PDF in a new tab</a></div>
        </object>
      </div>
    </section>
  );
}
