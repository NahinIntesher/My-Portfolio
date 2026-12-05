import Link from "next/link";
import { ArrowRight, BookOpen, FileText, FlaskConical, FolderKanban, GraduationCap, MapPin, type LucideIcon } from "lucide-react";
import { getContent } from "@/lib/content-store";
import { publicationForResearch } from "@/lib/research-publications";

type HomeCollection = {
  title: string;
  href: string;
  Icon: LucideIcon;
  items: { id: string; name: string; href?: string }[];
};

export default async function HomePage() {
  const { profile, heroBio, researchInterests, researchDetails, publications, teaching, education, projectDetails } = await getContent();
  const university = education.find(entry => /^(b\.sc\.|bachelor)/i.test(entry.degree))?.school;
  const collections: HomeCollection[] = [
    {
      title: "Research", href: "/research", Icon: FlaskConical,
      items: researchDetails.slice(0, 2).map(study => ({
        id: study.slug,
        name: publicationForResearch(study.slug, publications)?.title ?? study.title,
        href: `/research/${study.slug}`,
      })),
    },
    {
      title: "Teaching", href: "/teaching", Icon: GraduationCap,
      items: teaching.slice(0, 2).map(entry => ({ id: entry.role + entry.org, name: entry.role })),
    },
    {
      title: "Projects", href: "/projects", Icon: FolderKanban,
      items: projectDetails.slice(0, 2).map(project => ({ id: project.slug, name: project.name, href: `/projects/${project.slug}` })),
    },
  ];

  return (
    <div className="container academic-home monograph-home">
      <section className="academic-hero" aria-labelledby="academic-name">
        <div className="academic-intro">
          <h1 id="academic-name">{profile.name}</h1>
          <p className="academic-role">{profile.role}</p>
          <div className="home-affiliation">
            {university && <Link href="/education"><GraduationCap size={18} aria-hidden />{university}</Link>}
            {profile.location && <span><MapPin size={17} aria-hidden />{profile.location}</span>}
          </div>
          {heroBio && <p className="academic-bio">{heroBio}</p>}
          <div className="academic-actions">
            <Link href="/research" className="btn btn-solid"><BookOpen size={18} aria-hidden /> Explore research</Link>
            <Link href="/cv" prefetch={false} className="btn btn-ghost"><FileText size={17} aria-hidden /> View CV</Link>
          </div>
        </div>
        {profile.image && <figure className="academic-portrait">
          <img src={profile.image} alt={profile.name} width={320} height={320} fetchPriority="high" />
        </figure>}
      </section>

      {researchInterests.length > 0 && (
        <section className="home-interests" aria-labelledby="home-interests">
          <h2 id="home-interests">Research interests</h2>
          <ul>{researchInterests.map(interest => <li key={interest}>{interest}</li>)}</ul>
        </section>
      )}

      <div className="home-collections">
        {collections.filter(collection => collection.items.length > 0).map(({ title, href, Icon, items }) => (
          <section className="home-collection" key={title}>
            <h2><Icon size={23} strokeWidth={1.7} aria-hidden />{title}</h2>
            <ul>{items.map(item => (
              <li key={item.id}>{item.href ? <Link href={item.href}>{item.name}<ArrowRight size={16} aria-hidden /></Link> : item.name}</li>
            ))}</ul>
            <Link className="home-see-all" href={href}>See all {title.toLowerCase()}<ArrowRight size={17} aria-hidden /></Link>
          </section>
        ))}
      </div>
    </div>
  );
}
