import Link from "next/link";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <PageHead title="Page not found" />
        <Reveal>
          <Link href="/" className="text-link mt-6">← Back to home</Link>
        </Reveal>
      </div>
    </section>
  );
}
