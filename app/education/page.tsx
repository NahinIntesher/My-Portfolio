import { getContent } from "@/lib/content-store";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { CalendarDays, GraduationCap, MapPin } from "lucide-react";


export const metadata: Metadata = {
  title: "Education",
  description: "Academic record of Nahin Intesher.",
};

export default async function EducationPage() {
  const { education } = await getContent();
  return (
    <section className="section">
      <div className="container">
        <PageHead no="04" title="Education" tag="Academic Record" />
        <ol className="education-timeline" role="list">
          {education.map((entry) => (
            <li className="education-entry" key={entry.degree}>
              <span className="education-mark"><GraduationCap size={20} aria-hidden /></span>
              <div className="education-card">
                <header className="education-card-head">
                  <div>
                    <h2>{entry.degree}</h2>
                    <p className="education-school">{entry.school}</p>
                  </div>
                  {entry.result && <p className="education-result">{entry.result}</p>}
                </header>
                <div className="education-meta">
                  {entry.years && <span><CalendarDays size={16} aria-hidden />{entry.years}</span>}
                  {entry.place && <span><MapPin size={16} aria-hidden />{entry.place}</span>}
                </div>
                {entry.notes.length > 0 && (
                  <dl className="education-notes">
                    {entry.notes.map((note) => (
                      <div key={note.label}>
                        <dt>{note.label}</dt>
                        <dd>{note.text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
