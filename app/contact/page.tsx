import { getContent } from "@/lib/content-store";
import type { Metadata } from "next";
import { Mail, Phone, Linkedin, Github, ArrowUpRight } from "lucide-react";
import PageHead from "@/components/PageHead";
import CopyButton from "@/components/CopyButton";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Nahin Intesher for teaching, research and academic collaboration.",
};

export default async function ContactPage() {
  const { profile } = await getContent();
  const profiles = [
    { label: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
    { label: "GitHub", href: profile.github, Icon: Github },
  ];
  return (
    <section className="section">
      <div className="container">
        <PageHead no="09" title="Contact" tag="Contact" />
        <div className="academic-contact-grid">
          <section className="academic-panel" aria-labelledby="contact-details">
            <h2 id="contact-details">Contact details</h2>
            <ul className="academic-contact-list">
              <li><Mail size={20} aria-hidden /><div><strong>Email</strong><a href={`mailto:${profile.email}`}>{profile.email}</a></div><CopyButton value={profile.email} label="Copy email address" /></li>
              {profile.phone && <li><Phone size={20} aria-hidden /><div><strong>Phone</strong><a href={profile.phoneHref}>{profile.phone}</a></div></li>}
              {profiles.filter(({ href }) => href).map(({ label, href, Icon }) => (
                <li key={label}><Icon size={20} aria-hidden /><a href={href} target="_blank" rel="noopener noreferrer">{label}</a><ArrowUpRight size={16} aria-hidden /></li>
              ))}
            </ul>
          </section>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
