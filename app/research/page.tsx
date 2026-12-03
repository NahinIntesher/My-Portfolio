import { getContent } from "@/lib/content-store";
import Link from "next/link";
import { ArrowUpRight, Download, FileText } from "lucide-react";
import PageHead from "@/components/PageHead";
import { researchLayout, researchLayouts } from "@/lib/research-layout";


export const metadata = { title: "Research" };

export default async function ResearchPage({ searchParams }: { searchParams: Promise<{ layout?: string | string[] }> }) {
  const { researchDetails } = await getContent();
  const layout = researchLayout((await searchParams).layout);
  return (
    <section className="section">
      <div className="container">
        {layout && <nav className="research-layouts" aria-label="Compare research designs">
          {researchLayouts.map(option => <Link key={option.id} href={`/research?layout=${option.id}`} aria-current={option.id === layout ? "page" : undefined}>{option.label}</Link>)}
        </nav>}
        <div className="research-page-top">
          <PageHead no="02" title="Research" tag="Research" />
          <div className="research-document-actions">
            <Link href="/research/document" className="btn btn-solid">
              <FileText size={17} aria-hidden /> View research PDF
            </Link>
            <a href="/research.pdf?download=1" download="Nahin_Intesher_Research.pdf" className="btn btn-ghost">
              <Download size={17} /> Download PDF
            </a>
          </div>
        </div>
        <div className="research-cards" data-research-layout={layout ?? "monograph"}>
          {researchDetails.map((research) => (
            <Link
              className={`research-card${research.slug === "ai-awareness" ? " research-card-featured" : ""}`}
              key={research.slug}
              href={`/research/${research.slug}${layout ? `?layout=${layout}` : ""}`}
            >
              <span className="academic-label">{research.areas[0] || "Research"}</span>
              <h2>{research.title}</h2>
              <p>{research.short}</p>
              <span className="card-detail-link">
                Read research <ArrowUpRight size={18} aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
