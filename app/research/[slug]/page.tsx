import { getContent } from "@/lib/content-store";
import { researchLayout } from "@/lib/research-layout";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

type ResearchPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ layout?: string | string[] }>;
};

export async function generateMetadata({ params }: ResearchPageProps) {
  const { slug } = await params;
  const { researchDetails } = await getContent();
  const research = researchDetails.find(entry => entry.slug === slug);
  return { title: research?.title || "Research", description: research?.short };
}

export default async function ResearchDetail({ params, searchParams }: ResearchPageProps) {
  const [{ slug }, { layout: choice }, { researchDetails }] = await Promise.all([params, searchParams, getContent()]);
  const research = researchDetails.find(entry => entry.slug === slug);
  if (!research) notFound();
  const layout = researchLayout(choice);
  const preview = layout ? `?layout=${layout}` : "";
  const sections = [
    { id: "overview", title: "Overview" },
    ...(research.methods.length ? [{ id: "methods", title: "Methods" }] : []),
    ...(research.findings ? [{ id: "findings", title: "Findings" }] : []),
    ...(research.limits ? [{ id: "limitations", title: "Limitations" }] : []),
  ];

  return (
    <section className="section">
      <div className="container research-paper" data-research-layout={layout}>
        <Link href={`/research${preview}`} className="back-link"><ArrowLeft size={17} aria-hidden /> All research</Link>
        <header className="research-paper-header">
          <p className="academic-label">{research.status}</p>
          <h1>{research.title}</h1>
          <p className="research-paper-lede">{research.short}</p>
        </header>
        <div className="research-paper-grid">
          <aside className="research-paper-aside">
            <nav aria-label="On this page">
              <p>On this page</p>
              <ul>{sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ul>
            </nav>
            {!!research.areas.length && <div><p>Research areas</p><ul className="tech-tags">{research.areas.map(area => <li key={area}>{area}</li>)}</ul></div>}
          </aside>
          <article className="research-paper-body">
            <section id="overview"><h2>Overview</h2><p>{research.desc}</p></section>
            {!!research.methods.length && <section id="methods">
              <h2>Methods</h2><ul>{research.methods.map(method => <li key={method}>{method}</li>)}</ul>
              {!!research.tools.length && <p className="research-paper-tools"><strong>Tools and frameworks</strong> {research.tools.join(" · ")}</p>}
            </section>}
            {research.findings && <section id="findings" className="research-paper-findings"><h2>Findings</h2><p>{research.findings}</p></section>}
            {research.limits && <section id="limitations"><h2>Limitations</h2><p>{research.limits}</p></section>}
          </article>
        </div>
        <nav className="detail-next" aria-label="Other research">
          {researchDetails.filter(entry => entry.slug !== slug).slice(0, 2).map(entry =>
            <Link key={entry.slug} href={`/research/${entry.slug}${preview}`}>{entry.title}<ArrowUpRight size={17} aria-hidden /></Link>
          )}
        </nav>
      </div>
    </section>
  );
}
