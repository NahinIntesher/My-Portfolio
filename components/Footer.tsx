import { getContent } from "@/lib/content-store";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";

export default async function Footer() {
  const { profile, routes } = await getContent();
  const primary = routes.filter(route => ["/research", "/teaching", "/projects", "/education"].includes(route.href));
  return (
    <footer className="site-footer academic-footer">
      <div className="container">
        <div className="academic-footer-content">
          <div>
            <Link href="/" className="f-name">{profile.name}</Link>
            <p className="f-role">{profile.location}</p>
            <a className="academic-footer-email" href={`mailto:${profile.email}`}><Mail size={16} aria-hidden />{profile.email}</a>
          </div>
          <nav aria-label="Footer navigation">
            {primary.map(route => <Link key={route.href} href={route.href}>{route.short}</Link>)}
            <Link href="/contact">Contact</Link>
          </nav>
          <div className="academic-footer-profiles">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden /></a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden /></a>
            <Link href={profile.cv}>View CV <ArrowUpRight size={14} aria-hidden /></Link>
          </div>
        </div>
        <div className="academic-footer-end">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <div><Link href="/admin">Admin</Link><a href="#main">Back to top <ArrowUp size={14} aria-hidden /></a></div>
        </div>
      </div>
    </footer>
  );
}
