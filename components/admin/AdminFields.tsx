"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, BookOpen, ChevronRight, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import type { PortfolioContent } from "@/lib/content-defaults";
import { publicationForResearch } from "@/lib/research-publications";

export type Value = string | Value[] | { [key: string]: Value };
export type Media = { url: string; name: string; size: number };
type RecordValue = { [key: string]: Value };
type SharedProps = { library: Media[]; notify: (message: string) => void };
type FieldProps = SharedProps & {
  name: string;
  value: Value;
  template?: Value;
  path: string;
  onChange: (value: Value) => void;
  publications?: PortfolioContent["publications"];
  editPublication?: (id: string) => void;
  entryToOpen?: string;
  validate?: (value: Value) => string;
};

const fieldLabels: Record<string, string> = {
  about: "About", heroBio: "Introduction", cvFile: "CV document", researchFile: "Research PDF", github: "GitHub", githubLink: "GitHub repository",
  linkedin: "LinkedIn", phoneHref: "Phone link", pipelineImage: "Pipeline image", pipelineCaption: "Pipeline caption",
  limits: "Limitations", desc: "Description", short: "Summary", demo: "Live demo", bibtex: "BibTeX",
  projectDetails: "Projects", researchDetails: "Research", competitiveProgramming: "Programming profiles",
  slug: "URL slug", url: "URL", href: "Link URL",
};
export function fieldLabel(name: string) {
  return fieldLabels[name] ?? name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, first => first.toUpperCase());
}

const singular: Record<string, string> = {
  projectDetails: "project", researchDetails: "study", publications: "publication", researchInterests: "interest",
  teachingInterests: "interest", education: "education record", teaching: "teaching role", competitiveProgramming: "profile",
  achievements: "achievement", skills: "skill group", routes: "navigation link", paragraphs: "paragraph",
  notes: "note", gallery: "image", points: "point", areas: "area", methods: "method", tools: "tool", technologies: "technology",
};
const titleKeys = ["name", "title", "degree", "role", "label", "category", "platform", "short", "caption"];
const requiredTitles: Record<string, string> = {
  projectDetails: "name", researchDetails: "title", publications: "title", education: "degree",
  teaching: "role", achievements: "title", skills: "category", competitiveProgramming: "platform", routes: "short",
};
const mediaField = /^(image|cover|pipelineImage|cvFile|researchFile)$/;
const textArea = /^(desc|description|abstract|bibtex|heroBio|detail|goal|short|findings|limits|text)$/;
const studyFields = ["title", "short", "status", "desc"];
const layout: Record<string, Record<string, string[]>> = {
  projectDetails: { Details: ["name", "description", "category", "date"], Links: ["slug", "githubLink", "demo"], Technologies: ["technologies"], Media: ["cover", "gallery"], Workflow: ["pipelineImage", "pipelineCaption"] },
  researchDetails: { Details: ["title", "short", "status", "desc", "slug"], Methods: ["methods", "tools", "areas"], Results: ["findings", "limits"] },
  publications: { Details: ["title", "type", "year", "status"], Abstract: ["abstract"], Citation: ["bibtex"] },
  education: { Details: ["degree", "school", "place", "years", "result"], Notes: ["notes"] },
  teaching: { Details: ["role", "org", "period", "place", "desc"], Responsibilities: ["points"] },
  about: { Biography: ["paragraphs"], Goals: ["goal"] },
  profile: { Profile: ["name", "role", "location"], Contact: ["email", "phone", "phoneHref", "github", "linkedin", "website"], Media: ["image", "cvFile", "researchFile"] },
  achievements: { Details: ["title", "tag", "year", "detail"], Link: ["link"] },
};
const technicalFields: Record<string, string[]> = {
  profile: ["cv"], projectDetails: ["title", "subtitle"], researchDetails: ["index", "pipelineImage", "pipelineCaption", "gallery"],
  publications: ["id", "index"],
};

function asRecord(value: Value | undefined): RecordValue | undefined {
  return typeof value === "object" && !Array.isArray(value) ? value : undefined;
}

function blank(value: Value): Value {
  if (typeof value === "string") return "";
  if (Array.isArray(value)) return [];
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, blank(entry)]));
}

function recordTitle(value: Value) {
  if (typeof value === "string") return value.trim();
  const object = asRecord(value);
  return titleKeys.map(key => object?.[key]).find((title): title is string => typeof title === "string" && !!title.trim())?.trim() ?? "";
}

function prepareRecord(name: string, value: Value, otherItems: Value[], adding: boolean) {
  const object = asRecord(value);
  if (!object) return typeof value === "string" ? value.trim() : value;
  const next = { ...object };
  if (name === "publications" && adding) next.id = crypto.randomUUID();
  if (name === "projectDetails" && adding) next.title = next.name;
  if ((name === "projectDetails" || name === "researchDetails") && adding && !next.slug) {
    const base = recordTitle(value).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || (singular[name] || "item");
    const reserved = new Set(otherItems.map(item => asRecord(item)?.slug));
    if (name === "researchDetails") reserved.add("document");
    let slug = base;
    for (let suffix = 2; reserved.has(slug); suffix++) slug = base + "-" + suffix;
    next.slug = slug;
  }
  return next;
}

function TextField({ name, value, onChange, notify, library, path }: SharedProps & { name: string; value: string; onChange: (value: string) => void; path: string }) {
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const receiveUpload = useRef<((value: string) => void) | null>(null);
  useLayoutEffect(() => {
    receiveUpload.current = onChange;
    return () => { receiveUpload.current = null; };
  }, [onChange]);

  const isMedia = mediaField.test(name);
  const isPdf = name === "cvFile" || name === "researchFile";
  const files = isMedia ? library.filter(item => item.name.toLowerCase().endsWith(".pdf") === isPdf) : [];

  async function upload(file: File) {
    setUploading(true);
    setUploadMessage("");
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      receiveUpload.current?.(result.url);
      notify(receiveUpload.current ? "File uploaded. Save the record to use it." : "File uploaded to Media library.");
      setUploadMessage(result.name + " added to Media library.");
    } catch (error) {
      setUploadMessage((error as Error).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={"admin-field" + (isMedia ? " admin-media-field" : "")}>
      <label htmlFor={id}>{fieldLabel(name)}</label>
      {isMedia && value && !isPdf && <img className="admin-image-preview" src={value} alt={fieldLabel(name) + " preview"} />}
      {(textArea.test(name) && (name !== "short" || path.startsWith("researchDetails-"))) || path.startsWith("about-paragraphs-")
        ? <textarea id={id} rows={name === "bibtex" ? 6 : 4} value={value} onChange={e => onChange(e.target.value)} />
        : <input id={id} value={value} onChange={e => onChange(e.target.value)} />}
      {isMedia && <div className="admin-media-actions">
        <label className="admin-secondary admin-upload">
          <Upload size={15} aria-hidden />{uploading ? "Uploading…" : "Upload file"}
          <input type="file" accept={isPdf ? ".pdf" : ".png,.jpg,.jpeg,.webp"} disabled={uploading} onChange={e => {
            if (e.target.files?.[0]) void upload(e.target.files[0]);
            e.target.value = "";
          }} />
        </label>
        {files.length > 0 && <select aria-label={"Choose " + fieldLabel(name) + " from library"} value="" onChange={e => onChange(e.target.value)}>
          <option value="">Choose from Media library</option>
          {files.map(file => <option key={file.url} value={file.url}>{file.name}</option>)}
        </select>}
        {isPdf ? <button type="button" className="admin-secondary" onClick={() => onChange(name === "cvFile" ? "/cv.pdf" : "/research.pdf")}>
          Use project PDF
        </button> : value && <button type="button" className="admin-secondary" onClick={() => onChange("")}><X size={15} aria-hidden /> Clear</button>}
      </div>}
      {uploadMessage && <p className="studio-upload-message" role="status">{uploadMessage}</p>}
    </div>
  );
}

function GroupedFields({ name, value, template, path, hiddenFields = [], library, notify, onChange }: SharedProps & {
  name: string; value: RecordValue; template?: RecordValue; path: string; hiddenFields?: string[]; onChange: (value: Value) => void;
}) {
  const [activeGroup, setActiveGroup] = useState("");
  const excluded = [...(technicalFields[name] ?? []), ...hiddenFields];
  const keys = Object.keys(value).filter(key => !excluded.includes(key));
  if (name === "achievements" && template?.link && !keys.includes("link")) keys.push("link");
  const configured = Object.entries(layout[name] ?? {});
  const grouped = new Set(configured.flatMap(([, list]) => list));
  const groups = [...configured, [configured.length ? "Other" : "Details", keys.filter(key => !grouped.has(key))] as const]
    .map(([group, fields]) => ({ group, fields: fields.filter(key => keys.includes(key)) }))
    .filter(group => group.fields.length);
  const active = groups.find(group => group.group === activeGroup) ?? groups[0];
  if (!active) return null;

  return <>
    {groups.length > 1 && <div className="studio-field-groups" role="group" aria-label="Edit section">
      {groups.map(({ group }) => <button type="button" key={group} aria-pressed={active.group === group} onClick={() => setActiveGroup(group)}>{group}</button>)}
    </div>}
    {groups.map(group => <div className="admin-fields studio-field-grid" key={group.group} hidden={active.group !== group.group}>
      {group.fields.map(key => {
        const field = value[key];
        if (key === "link" && name === "achievements") {
          const { link: _link, ...other } = value;
          return <div className="studio-full-field" key={key}>
            {field ? <>
              <AdminField name={key} value={field} template={template?.[key]} path={path + "-" + key} library={library} notify={notify} onChange={next => onChange({ ...value, [key]: next })} />
              <button type="button" className="admin-secondary admin-danger" onClick={() => onChange(other)}>Remove link</button>
            </> : <button type="button" className="admin-secondary" onClick={() => onChange({ ...value, link: blank(template?.link ?? { label: "", href: "" }) })}>
              <Plus size={16} aria-hidden /> Add link
            </button>}
          </div>;
        }
        if (field === undefined && template?.[key] === undefined) return null;
        return <div className={typeof field !== "string" || mediaField.test(key) || textArea.test(key) ? "studio-full-field" : undefined} key={key}>
          <AdminField name={key} value={field ?? blank(template![key])} template={template?.[key]} path={path + "-" + key} library={library} notify={notify} onChange={next => onChange({ ...value, [key]: next })} />
        </div>;
      })}
    </div>)}
  </>;
}

function RecordDialog({ name, path, initial, template, adding, title, publicationId, editPublication, onClose, onApply, onDelete, library, notify }: SharedProps & {
  name: string; path: string; initial: Value; template: Value; adding: boolean; title: string; publicationId?: string;
  editPublication?: (id: string) => void; onClose: () => void; onApply: (value: Value) => string; onDelete: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const itemName = singular[name] ?? "item";
  const object = asRecord(draft);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    modal.showModal();
    heading.current?.focus({ preventScroll: true });
    const viewport = window.visualViewport;
    const body = modal.querySelector<HTMLElement>(".studio-record-body");
    let frame = 0;

    // Some mobile browsers shrink only the visual viewport when the keyboard opens.
    function fitViewport() {
      if (!viewport || !modal) return;
      modal.style.setProperty("--record-visible-height", viewport.height + "px");
      const bottom = Math.max(0, document.documentElement.clientHeight - viewport.height - viewport.offsetTop);
      modal.style.setProperty("--record-keyboard-inset", bottom + "px");
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const focused = document.activeElement;
        if (!body || !(focused instanceof HTMLElement) || !body.contains(focused) || focused.closest("dialog") !== modal) return;
        const bounds = body.getBoundingClientRect();
        const field = focused.getBoundingClientRect();
        if (field.bottom > bounds.bottom - 10) body.scrollTop += field.bottom - bounds.bottom + 10;
        else if (field.top < bounds.top + 10) body.scrollTop -= bounds.top + 10 - field.top;
      });
    }

    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    return () => {
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      cancelAnimationFrame(frame);
      if (modal.open) modal.close();
    };
  }, []);

  function close(next: () => void = onClose) {
    if (JSON.stringify(draft) !== JSON.stringify(initial) && !window.confirm("Discard changes to this record?")) return;
    dialog.current?.close();
    next();
  }

  function apply() {
    const required = requiredTitles[name];
    if (!publicationId && required && !String(object?.[required] ?? "").trim()) {
      setError(fieldLabel(required) + " is required.");
      return;
    }
    if (!publicationId && !recordTitle(draft) && !object?.image) {
      setError("Enter a name, title or value for this record.");
      return;
    }
    const link = asRecord(object?.link);
    if (name === "achievements" && link && (!String(link.label ?? "").trim() || !String(link.href ?? "").trim())) {
      setError("Enter both a label and URL for the achievement link, or remove the link.");
      return;
    }
    const problem = onApply(draft);
    if (problem) setError(problem);
    else dialog.current?.close();
  }

  return <dialog ref={dialog} className="studio-record-dialog studio-record-editor" aria-labelledby={titleId} onCancel={event => {
    event.preventDefault();
    close();
  }}>
    <div className="studio-record-frame">
      <header className="studio-record-header">
        <h2 ref={heading} tabIndex={-1} id={titleId}>{adding ? "Add " + itemName : title}</h2>
        <button className="admin-secondary studio-record-close" type="button" aria-label="Close editor" onClick={() => close()}><X size={20} aria-hidden /></button>
      </header>
      <div className="studio-record-body">
        {publicationId && <button type="button" className="admin-secondary studio-linked-record" onClick={() => close(() => editPublication?.(publicationId))}><BookOpen size={16} aria-hidden /> Edit publication record</button>}
        {object
          ? <GroupedFields name={name} value={object} template={asRecord(template)} path={path} library={library} notify={notify} onChange={setDraft} hiddenFields={publicationId ? studyFields : undefined} />
          : <AdminField name={fieldLabel(itemName)} value={draft} template={template} path={path} library={library} notify={notify} onChange={setDraft} />}
      </div>
      <footer className="studio-record-footer">
        {error && <p className="studio-record-error" role="alert">{error}</p>}
        {confirmDelete ? <div className="studio-record-confirm">
          <p>Remove this {itemName} from the draft?</p>
          <button type="button" className="admin-secondary" onClick={() => setConfirmDelete(false)}>Keep record</button>
          <button type="button" className="admin-secondary admin-danger" onClick={() => {
            dialog.current?.close();
            onDelete();
          }}>Remove {itemName}</button>
        </div> : <>
          {!adding && <button type="button" className="admin-secondary admin-danger" onClick={() => setConfirmDelete(true)}><Trash2 size={16} aria-hidden /> Delete</button>}
          <div className="studio-record-save">
            <button type="button" className="admin-secondary" onClick={() => close()}>Cancel</button>
            <button type="button" className="admin-primary" onClick={apply}>Save to draft</button>
          </div>
        </>}
      </footer>
    </div>
  </dialog>;
}

function CollectionField({ name, value, template, path, onChange, library, notify, publications, editPublication, entryToOpen, validate }: FieldProps & { value: Value[] }) {
  const [ids, setIds] = useState(() => value.map((_, index) => index));
  const nextId = useRef(value.length);
  const reorderFocus = useRef<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<number | "new" | null>(() => {
    if (!entryToOpen) return null;
    const index = value.findIndex(item => {
      const record = asRecord(item);
      return record?.id === entryToOpen || record?.slug === entryToOpen;
    });
    return index < 0 ? null : index;
  });

  const examples = Array.isArray(template) ? template : value;
  const sample = examples.find(item => asRecord(item)?.link) ?? examples[0] ?? value[0] ?? (name === "gallery" ? { image: "", caption: "" } : "");
  const itemName = singular[name] ?? "item";
  const cards = value.map((item, index) => {
    const record = asRecord(item);
    const publication = publications && typeof record?.slug === "string" ? publicationForResearch(record.slug, publications) : undefined;
    const title = publication?.title || recordTitle(item) || "Untitled " + itemName;
    const detail = record?.category || record?.year || record?.org || record?.school || record?.status;
    const cover = typeof record?.cover === "string" ? record.cover : "";
    return { id: ids[index], index, item, publication, title, cover, detail: typeof detail === "string" ? detail : "" };
  });
  const term = query.trim().toLowerCase();
  const visible = cards.filter(card => (card.title + " " + card.detail).toLowerCase().includes(term));
  const edited = cards.find(card => card.id === active);

  useLayoutEffect(() => {
    reorderFocus.current?.focus({ preventScroll: true });
    reorderFocus.current?.scrollIntoView({ block: "nearest" });
    reorderFocus.current = null;
  }, [ids]);

  function move(index: number, delta: number, button: HTMLButtonElement) {
    const to = index + delta;
    if (to < 0 || to >= value.length) return;
    const next = [...value], nextIds = [...ids];
    [next[index], next[to]] = [next[to], next[index]];
    [nextIds[index], nextIds[to]] = [nextIds[to], nextIds[index]];
    reorderFocus.current = button;
    setIds(nextIds);
    onChange(next);
  }

  function save(nextValue: Value) {
    const adding = active === "new";
    const index = edited?.index ?? value.length;
    const items = [...value];
    items[index] = prepareRecord(name, nextValue, value.filter((_, position) => position !== index), adding);
    const error = validate?.(items);
    if (error) return error;
    if (adding) {
      setIds([...ids, nextId.current++]);
      setQuery("");
    }
    onChange(items);
    setActive(null);
    return "";
  }

  function remove() {
    if (!edited) return;
    setIds(ids.filter(id => id !== edited.id));
    onChange(value.filter((_, index) => index !== edited.index));
    setActive(null);
  }

  function newRecord() {
    const entry = blank(sample);
    const object = asRecord(entry);
    if (object && name === "achievements") delete object.link;
    return entry;
  }

  return <section className="studio-collection" aria-label={fieldLabel(name)}>
    <div className="studio-collection-tools">
      <label className="studio-media-search">
        <Search size={17} aria-hidden />
        <input type="search" aria-label={"Search " + fieldLabel(name).toLowerCase()} placeholder={"Search " + fieldLabel(name).toLowerCase()} value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <button type="button" className="admin-primary" onClick={() => setActive("new")}><Plus size={18} aria-hidden /> Add {itemName}</button>
    </div>
    {visible.length > 0 ? <ul className="studio-record-list">
      {visible.map(card => <li className="studio-record-row" key={card.id}>
        <button type="button" className="studio-record-open" aria-label={"Edit " + card.title} onClick={() => setActive(card.id)}>
          {card.cover
            ? <img className="studio-record-thumb" src={card.cover} width={44} height={33} alt="" loading="lazy" />
            : <Pencil size={16} aria-hidden />}
          <span><strong>{card.title}</strong>{card.detail && <small>{card.detail}</small>}</span>
          <ChevronRight size={16} aria-hidden />
        </button>
        {value.length > 1 && <div className="studio-record-order" aria-label="Reorder">
          <button type="button" className="admin-secondary" aria-disabled={card.index === 0} aria-label={"Move " + card.title + " up"} onClick={event => move(card.index, -1, event.currentTarget)}><ArrowUp size={16} aria-hidden /></button>
          <button type="button" className="admin-secondary" aria-disabled={card.index === value.length - 1} aria-label={"Move " + card.title + " down"} onClick={event => move(card.index, 1, event.currentTarget)}><ArrowDown size={16} aria-hidden /></button>
        </div>}
      </li>)}
    </ul> : <p className="admin-empty" role="status">{value.length ? "No matching records." : "No records yet."}</p>}
    {(edited || active === "new") && <RecordDialog
      key={active}
      name={name}
      path={path + "-" + (edited?.id ?? "new")}
      title={edited?.title ?? ""}
      adding={active === "new"}
      initial={edited?.item ?? newRecord()}
      template={sample}
      publicationId={edited?.publication?.id}
      editPublication={editPublication}
      onClose={() => setActive(null)}
      onApply={save}
      onDelete={remove}
      library={library}
      notify={notify}
    />}
  </section>;
}

export default function AdminField(props: FieldProps) {
  if (typeof props.value === "string") return <TextField {...props} value={props.value} onChange={props.onChange} />;
  if (Array.isArray(props.value)) return <CollectionField {...props} value={props.value} />;
  return <GroupedFields {...props} value={props.value} template={asRecord(props.template)} />;
}
