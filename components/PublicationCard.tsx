"use client";

import { useState, useId } from "react";
import { ChevronDown, Copy, Check } from "lucide-react";
import type { Publication } from "@/lib/data";

export default function PublicationCard({ pub }: { pub: Publication }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelId = useId();

  async function copyBibtex() {
    let success = false;
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      success = true;
    } catch {
      const t = document.createElement("textarea");
      t.value = pub.bibtex;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try { success = document.execCommand("copy"); } catch {}
      t.remove();
    }
    if (!success) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article className="pub">
      <div className="pub-row">
        <div>
          <h2>{pub.title}</h2>
          <p className="pub-meta"><b>{pub.type}</b> · {pub.year} · {pub.status}</p>
        </div>
        <div className="pub-actions">
          <button className={`chip-btn${open ? " is-open" : ""}`} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
            Abstract <ChevronDown size={12} className="chip-caret" />
          </button>
          <button className={`chip-btn${copied ? " is-copied" : ""}`} onClick={copyBibtex} aria-label={`Copy BibTeX entry for ${pub.title}`}>
            {copied ? "Copied" : "BibTeX"} {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>
      </div>
      <div id={panelId} className={`pub-abs${open ? " open" : ""}`} hidden={!open}>
        <div>
          <p>{pub.abstract}</p>
        </div>
      </div>
    </article>
  );
}
