import { getContent } from "@/lib/content-store";
import PageHead from "@/components/PageHead";
import { Trophy, GraduationCap, Code2, ArrowUpRight, Award } from "lucide-react";

export const metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const { achievements, competitiveProgramming } = await getContent();
  const groups = [
    { id: "awards", title: "Awards", items: achievements.filter(award => award.tag !== "Scholarship") },
    { id: "scholarships", title: "Scholarships", items: achievements.filter(award => award.tag === "Scholarship") },
  ].filter(group => group.items.length > 0);

  return (
    <section className="section"><div className="container">
      <PageHead title="Achievements" />
      <div className="achievement-groups">
        {groups.map(group => (
          <section className="achievement-group" key={group.id} aria-labelledby={group.id}>
            <h2 id={group.id}>{group.title}</h2>
            <div className="achievement-records">
              {group.items.map(award => {
                const Icon = award.tag === "Scholarship" ? GraduationCap : award.tag === "Champion" ? Trophy : Award;
                return <article className="award-entry" key={award.title + award.detail}>
                  <span className="achievement-icon"><Icon size={22} strokeWidth={1.65} aria-hidden /></span>
                  <div className="achievement-record-body">
                    <header><h3>{award.title}</h3><span className="award-year">{award.year}</span></header>
                    <p>{award.detail}</p>
                    {award.link && <a className="text-link" href={award.link.href} target="_blank" rel="noopener noreferrer">{award.link.label}<ArrowUpRight size={16} aria-hidden /></a>}
                  </div>
                </article>;
              })}
            </div>
          </section>
        ))}
      </div>
      {!!competitiveProgramming.length && <section className="academic-competitive" aria-labelledby="competitive-heading">
        <div className="achievement-section-title"><Code2 size={23} aria-hidden /><h2 id="competitive-heading">Competitive programming</h2></div>
        <div className="cp-panels">{competitiveProgramming.map(item => <a key={item.platform} className="cp-panel" href={item.url} target="_blank" rel="noopener noreferrer">
          <div><h3>{item.platform}</h3><p>{item.handle}</p></div><span>{item.detail}<ArrowUpRight size={17} aria-hidden /></span>
        </a>)}</div>
      </section>}
    </div></section>
  );
}
