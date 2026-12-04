import Pipeline from "@/components/Pipeline";
import { getContent } from "@/lib/content-store";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github, Layers } from "lucide-react";

export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { projectDetails }] = await Promise.all([params, getContent()]);
  const p = projectDetails.find((p) => p.slug === slug);
  return { title: p?.name || "Project", description: p?.description };
}
export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ projectDetails }, { slug }] = await Promise.all([getContent(), params]);
  const p = projectDetails.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <section className="section">
      <div className="container detail-shell academic-detail">
        <Link href="/projects" className="back-link">
          <ArrowLeft size={17} /> All projects
        </Link>
        <header className="detail-heading">
          <h1>{p.name}</h1>
          {(p.githubLink || p.demo) && <div className="detail-actions">
              {p.githubLink && <a
                className="btn btn-solid"
                href={p.githubLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={18} aria-hidden /> Repository <ArrowUpRight size={17} aria-hidden />
              </a>}
              {p.demo && (
                <a
                  className="btn btn-ghost"
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo <ArrowUpRight size={17} aria-hidden />
                </a>
              )}
          </div>}
        </header>
        {p.cover && <figure className="academic-project-cover"><img src={p.cover} width={1000} height={600} alt={`${p.name} interface`} /></figure>}
        <div className="detail-grid">
          <article className="detail-prose">
            <h2>About the project</h2>
            <p>{p.description}</p>
          </article>
          <aside className="detail-aside">
            <h2>
              <Layers size={20} /> Technologies
            </h2>
            <ul className="tech-tags">
              {p.technologies.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <dl className="detail-facts">
              <dt>Category</dt>
              <dd>{p.category}</dd>
              <dt>Period</dt>
              <dd>{p.date}</dd>
            </dl>
          </aside>
        </div>
        <Pipeline image={p.pipelineImage} caption={p.pipelineCaption} gallery={p.gallery} />
        <nav className="detail-next" aria-label="Other projects">
          {projectDetails
            .filter((a) => a.slug !== p.slug && a.category === p.category)
            .slice(0, 2)
            .map((a) => (
              <Link key={a.slug} href={`/projects/${a.slug}`}>
                {a.name}
                <ArrowUpRight size={17} aria-hidden />
              </Link>
            ))}
        </nav>
      </div>
    </section>
  );
}
