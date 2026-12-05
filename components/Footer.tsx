import { getContent } from "@/lib/content-store";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";

export default async function Footer() {
  const { profile } = await getContent();
  return (
    <footer className="site-footer academic-footer">
      <div className="container">
        <div className="academic-footer-content">
          <div>
            <Link href="/" className="f-name">{profile.name}</Link>
            <p className="f-role">{profile.location}</p>
            <a className="academic-footer-email" href={`mailto:${profile.email}`}><Mail size={16} aria-hidden />{profile.email}</a>
          </div>
          <div className="academic-footer-profiles">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden /></a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden /></a>
            <Link href="/cv" prefetch={false}>View CV <ArrowUpRight size={14} aria-hidden /></Link>
          </div>
        </div>
        <div className="academic-footer-end">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href="#main">Back to top <ArrowUp size={14} aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
