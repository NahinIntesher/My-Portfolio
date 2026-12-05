import { getContent } from "@/lib/content-store";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import PageHead from "@/components/PageHead";
import { researchLayout, researchLayouts } from "@/lib/research-layout";
import { publicationForResearch } from "@/lib/research-publications";


export const metadata = { title: "Research" };

export default async function ResearchPage({ searchParams }: { searchParams: Promise<{ layout?: string | string[] }> }) {
  const [{ researchDetails, publications }, { layout: choice }] = await Promise.all([getContent(), searchParams]);
  const layout = researchLayout(choice);
  return (
    <section className="section">
      <div className="container">
        {layout && <nav className="research-layouts" aria-label="Compare research designs">
          {researchLayouts.map(option => <Link key={option.id} href={`/research?layout=${option.id}`} aria-current={option.id === layout ? "page" : undefined}>{option.label}</Link>)}
        </nav>}
        <div className="research-page-top">
          <PageHead title="Research" />
          <div className="research-document-actions">
            <Link href="/research/document" prefetch={false} className="btn btn-solid">
              <FileText size={17} aria-hidden /> View research PDF
            </Link>
            <Link href="/publications" className="btn btn-ghost"><BookOpen size={17} aria-hidden /> Publications</Link>
          </div>
        </div>
        <div className="research-cards" data-research-layout={layout ?? "monograph"}>
          {researchDetails.map((research) => {
            const publication = publicationForResearch(research.slug, publications);
            const status = publication?.status || research.status;
            return (
              <Link
                className={`research-card${research.slug === "ai-awareness" ? " research-card-featured" : ""}`}
                key={research.slug}
                href={`/research/${research.slug}${layout ? `?layout=${layout}` : ""}`}
              >
                <span className="research-card-meta">{publication?.type || research.areas[0]}{publication?.year ? ` · ${publication.year}` : ""}</span>
                <h2>{publication?.title ?? research.title}</h2>
                {status && <p>{status}</p>}
                <span className="card-detail-link">Read research <ArrowRight size={18} aria-hidden /></span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
