import { getContent } from "@/lib/content-store";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import PublicationCard from "@/components/PublicationCard";


export const metadata: Metadata = {
  title: "Publications",
  description:
    "Publications and research output of Nahin Intesher, ongoing thesis and manuscript.",
};

export default async function PublicationsPage() {
  const { publications } = await getContent();
  return (
    <section className="section">
      <div className="container">
        <PageHead title="Publications" />
        <div className="pub-list">
          {publications.map((publication) => (
            <PublicationCard key={publication.id} pub={publication} />
          ))}
        </div>
      </div>
    </section>
  );
}
