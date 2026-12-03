import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { getContent } from "@/lib/content-store";

export default async function HomePage() {
  const { profile, heroBio, researchInterests, researchDetails, teaching, education } = await getContent();
  const selected = researchDetails.slice(0, 3);
  const university = education.find(entry => /^(b\.sc\.|bachelor)/i.test(entry.degree))?.school;

  return (
    <div className="container academic-home monograph-home">
      <section className="academic-hero" aria-labelledby="academic-name">
        <div className="academic-intro">
          {university && <p className="academic-label">{university}</p>}
          <h1 id="academic-name">{profile.name}</h1>
          <p className="academic-role">{profile.role}</p>
          <p className="academic-bio">{heroBio}</p>
          <div className="academic-actions">
            <Link href="/research" className="btn btn-solid"><BookOpen size={18} aria-hidden /> Explore research</Link>
            <Link href={profile.cv} className="btn btn-ghost"><FileText size={17} aria-hidden /> View CV</Link>
          </div>
        </div>
        {profile.image && <figure className="academic-portrait">
          <img src={profile.image} alt={profile.name} width={320} height={320} fetchPriority="high" />
          <figcaption>{profile.location}</figcaption>
        </figure>}
      </section>

      <div className="monograph-home-content">
        <div>
          {!!selected.length && <section className="monograph-home-section" aria-labelledby="home-research">
            <div className="monograph-section-head"><h2 id="home-research">Selected research</h2><Link href="/research">All research <ArrowUpRight size={15} aria-hidden /></Link></div>
            {selected.map(study => <article className="monograph-entry" key={study.slug}>
              <div className="monograph-entry-meta"><span>{study.areas[0]}</span></div>
              <h3><Link href={`/research/${study.slug}`}>{study.title} <ArrowUpRight size={16} aria-hidden /></Link></h3>
              <p>{study.short}</p>
            </article>)}
          </section>}
          {!!teaching.length && <section className="monograph-home-section" aria-labelledby="home-teaching">
            <div className="monograph-section-head"><h2 id="home-teaching">Teaching experience</h2><Link href="/teaching">All teaching <ArrowUpRight size={15} aria-hidden /></Link></div>
            {teaching.slice(0, 2).map(entry => <article className="monograph-entry" key={entry.role + entry.org}>
              <div className="monograph-entry-meta"><span>{entry.org}</span><span>{entry.period}</span></div>
              <h3>{entry.role}</h3>
              <p>{entry.desc}</p>
            </article>)}
          </section>}
        </div>

        {!!researchInterests.length && <aside className="monograph-interests" aria-labelledby="home-interests">
          <h2 id="home-interests">Research interests</h2>
          <ul>{researchInterests.map(interest => <li key={interest}>{interest}</li>)}</ul>
          <Link href="/research/document">Research PDF <ArrowUpRight size={15} aria-hidden /></Link>
        </aside>}
      </div>
    </div>
  );
}
