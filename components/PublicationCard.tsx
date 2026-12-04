"use client";

import { useEffect, useId, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { Publication } from "@/lib/data";

export default function PublicationCard({ pub }: { pub: Publication }) {
  const [open, setOpen] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const id = useId();
  const titleId = `${id}-title`;
  const abstractId = `${id}-abstract`;

  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyBibtex() {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <article className="pub publication-card" id={`publication-${pub.id}`} aria-labelledby={titleId}>
      <div className="publication-summary">
        <div className="publication-details">
          <h2 id={titleId}>{pub.title}</h2>
          <div className="publication-meta">
            {pub.type && <span className="publication-type">{pub.type}</span>}
            {pub.year && <span>{pub.year}</span>}
            {pub.status && <span>{pub.status}</span>}
          </div>
        </div>
        {(pub.abstract || pub.bibtex) && (
          <div className="publication-actions">
            {pub.abstract && <button type="button" className="publication-button publication-abstract-button" aria-expanded={open} aria-controls={abstractId} onClick={() => setOpen(visible => !visible)}>
              Abstract <ChevronDown size={16} aria-hidden />
            </button>}
            {pub.bibtex && <button type="button" className="publication-button" onClick={copyBibtex}>
              {copyState === "copied" ? <><Check size={16} aria-hidden /> Copied</> : <><Copy size={16} aria-hidden /> Copy BibTeX</>}
            </button>}
          </div>
        )}
      </div>
      {pub.abstract && <div className="publication-panel" id={abstractId} hidden={!open}>
        <p>{pub.abstract}</p>
      </div>}
      {copyState === "manual" && <div className="publication-panel">
        <label htmlFor={`${id}-bibtex`}>Select and copy the BibTeX citation</label>
        <textarea id={`${id}-bibtex`} value={pub.bibtex} readOnly rows={5} onFocus={event => event.currentTarget.select()} />
      </div>}
      <span className="sr-only" role="status">
        {copyState === "copied" ? "BibTeX copied to clipboard." : copyState === "manual" ? "BibTeX is ready for manual copy below." : ""}
      </span>
    </article>
  );
}
