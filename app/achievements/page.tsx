import { getContent } from "@/lib/content-store";
import PageHead from "@/components/PageHead";
import { Trophy, GraduationCap, Code2, ArrowUpRight } from "lucide-react";

export const metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const { achievements, competitiveProgramming } = await getContent();

  return (
    <section className="section"><div className="container">
      <PageHead no="08" title="Achievements" tag="Awards & Scholarships" />
      <section className="academic-awards" aria-label="Awards and scholarships">
        {achievements.map((award) => {
          const Icon = award.tag === "Scholarship" ? GraduationCap : Trophy;
          return <article className="award-entry" key={award.title + award.detail}>
            <div className="award-entry-top"><Icon size={21} aria-hidden /><span className="award-date">{award.year}</span></div>
            <h2>{award.title}</h2>
            <p>{award.detail}</p>
            {award.link && <a className="text-link" href={award.link.href} target="_blank" rel="noopener noreferrer">{award.link.label}<ArrowUpRight size={16} aria-hidden /></a>}
          </article>;
        })}
      </section>
      {!!competitiveProgramming.length && <section className="academic-competitive" aria-labelledby="competitive-heading">
        <div className="achievement-section-title"><Code2 size={23} aria-hidden /><h2 id="competitive-heading">Competitive programming</h2></div>
        <div className="cp-panels">{competitiveProgramming.map(item => <a key={item.platform} className="cp-panel" href={item.url} target="_blank" rel="noopener noreferrer">
          <div><h3>{item.platform}</h3><p>{item.handle}</p></div><span>{item.detail}<ArrowUpRight size={17} aria-hidden /></span>
        </a>)}</div>
      </section>}
    </div></section>
  );
}
