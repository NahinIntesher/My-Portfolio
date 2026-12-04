"use client";
import { useContent } from "@/components/ContentProvider";
import Link from "next/link";
import { useState } from "react";
import { Search, ArrowUpRight, X, MessageSquare, Gamepad2, Layers, Github, ExternalLink } from "lucide-react";

export default function ProjectExplorer() {
  const { projectDetails } = useContent();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const visible = projectDetails.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      `${p.name} ${p.description} ${p.technologies.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <>
      <div className="project-toolbar">
        <div className="filter-tabs" role="group" aria-label="Filter projects">
          {["All", ...Array.from(new Set(projectDetails.map(p => p.category)))].map((c) => (
            <button
              key={c}
              aria-pressed={filter === c}
              className={filter === c ? "selected" : ""}
              onClick={() => setFilter(c)}
            >
              {c}
              <span>
                {c === "All"
                  ? projectDetails.length
                  : projectDetails.filter((p) => p.category === c).length}
              </span>
            </button>
          ))}
        </div>
        <div className="project-search">
          <Search size={18} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <p className="results-note" role="status">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>
      <div className="project-grid">
        {visible.map((p) => (
          <article className="project-card project-card-link" key={p.slug}>
            <Link href={`/projects/${p.slug}`} className="cover-wrap" aria-label={`View ${p.name}`}>
              {p.cover ? <img
                src={p.cover}
                alt={`${p.name} interface concept`}
                width={1000}
                height={600}
                loading="lazy"
                decoding="async"
              /> : <div className="project-cover-fallback" aria-hidden="true">
                {p.slug === "talkie" ? <MessageSquare /> : p.slug === "vitkotika" ? <Gamepad2 /> : <Layers />}
                <span>{p.name}</span>
              </div>}
            </Link>
            <div className="project-body">
              <h2><Link href={`/projects/${p.slug}`}>{p.name} <ArrowUpRight size={18} aria-hidden /></Link></h2>
              <ul className="project-card-tech" aria-label="Technologies">
                {p.technologies.slice(0, 3).map(technology => <li key={technology}>{technology}</li>)}
              </ul>
              {(p.githubLink || p.demo) && <div className="academic-project-actions">
                {p.githubLink && <a href={p.githubLink} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} source code`}><Github size={15} aria-hidden /> Code</a>}
                {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live`}><ExternalLink size={15} aria-hidden /> Live</a>}
              </div>}
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="empty-results">
          <h2>No matching projects</h2>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setQuery("");
              setFilter("All");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  );
}
