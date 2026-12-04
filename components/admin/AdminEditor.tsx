'use client';

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

import Link from 'next/link';

import { useRouter } from 'next/navigation';

import { Save, Upload, Trash2, Plus, ChevronUp, ChevronDown, ExternalLink, LogOut, Image as ImageIcon, Download, FileText, Menu, X, LayoutDashboard, UserRound, FlaskConical, FolderKanban, GraduationCap, BookOpen, Award, Code2, Compass, Activity, ContactRound, Settings2, ArrowUpRight, ArrowRight, Search, Copy, Loader2, PanelLeft, PanelRight, type LucideIcon } from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';

import { defaultContent,type PortfolioContent } from '@/lib/content-defaults';

import { contentSchema } from '@/lib/content-validation';
import { publicationForResearch } from '@/lib/research-publications';



type Value=string|Value[]|{[key:string]:Value};

type Media={url:string;name:string;size:number};

const titles:Record<string,string>={profile:'Profile & contact',heroBio:'Homepage bio',about:'About',researchInterests:'Research interests',research:'Research source',researchDetails:'Research',projectDetails:'Projects',publications:'Publications',education:'Education',teaching:'Teaching',teachingInterests:'Teaching interests',skills:'Skills',achievements:'Achievements',competitiveProgramming:'Programming profiles',reference:'Academic reference',now:'Current activity',routes:'Navigation'};

const groups=[

  {title:'Workspace',keys:['overview']},

  {title:'Portfolio',keys:['profile','heroBio','about','projectDetails']},

  {title:'Academic',keys:['researchDetails','researchInterests','publications','education','teaching','teachingInterests']},

  {title:'Experience',keys:['skills','achievements','competitiveProgramming','reference','now']},

  {title:'Manage',keys:['routes','media','advanced']},

];

const sectionIcons:Record<string,LucideIcon>={overview:LayoutDashboard,profile:UserRound,heroBio:FileText,about:ContactRound,projectDetails:FolderKanban,researchDetails:FlaskConical,researchInterests:Compass,publications:BookOpen,education:GraduationCap,teaching:GraduationCap,teachingInterests:BookOpen,skills:Code2,achievements:Award,competitiveProgramming:Code2,reference:ContactRound,now:Activity,routes:Compass,media:ImageIcon,advanced:Settings2};

const sectionTitle=(key:string)=>key==='overview'?'Overview':key==='media'?'Media library':key==='advanced'?'Backup & import':titles[key]||label(key);

const fieldLabels:Record<string,string>={cv:'CV page',cvFile:'CV document',github:'GitHub',linkedin:'LinkedIn',githubLink:'GitHub repository',phoneHref:'Phone link',pipelineImage:'Working pipeline image',pipelineCaption:'Pipeline caption',limits:'Limitations',heroBio:'Introduction',researchDetails:'Research',projectDetails:'Projects',competitiveProgramming:'Programming profiles',demo:'Live demo',technologies:'Technologies'};
const label=(s:string)=>fieldLabels[s]||s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());

function blank(value:Value):Value{return typeof value==='string'?'':Array.isArray(value)?[]:Object.fromEntries(Object.entries(value).map(([k,v])=>[k,blank(v)]));}

const mediaField=(name:string)=>/^(image|cover|pipelineImage|cvFile)$/.test(name);

type FieldProps = {
  name: string;
  value: Value;
  template?: Value;
  onChange: (value: Value) => void;
  notify: (message: string) => void;
  library: Media[];
  path: string;
  hiddenFields?: readonly string[];
  publications?: PortfolioContent['publications'];
  editPublication?: (id: string) => void;
  entryToOpen?: string;
};

const publicationFields = ['title', 'short', 'status', 'desc'];

function ArrayField({ name, value, template, onChange, notify, library, path, publications, editPublication, entryToOpen }: FieldProps & { value: Value[] }) {
  const [itemIds, setItemIds] = useState(() => value.map((_, index) => index));
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<number[] | null>(null);
  const list = useRef<HTMLElement>(null);
  const nextId = useRef(value.length);
  const pendingFocus = useRef<HTMLElement | null>(null);
  const pendingAddedItem = useRef<number | null>(null);
  const example = (Array.isArray(template) ? template[0] : undefined) ?? value[0] ?? (name === 'gallery' ? { image: '', caption: '' } : '');
  const cards = value.map((item, index) => {
    const details = typeof item === 'object' && !Array.isArray(item) ? item : null;
    const publication = publications && typeof details?.slug === 'string' ? publicationForResearch(details.slug, publications) : undefined;
    const title = publication?.title || (typeof item === 'string' ? `${label(name)} ${index + 1}` :
      String(details?.name || details?.title || details?.degree || details?.role || details?.label || details?.category || details?.platform || `Item ${index + 1}`));
    return { id: itemIds[index], item, index, title, publication };
  });

  useLayoutEffect(() => {
    const added = pendingAddedItem.current;
    if (added !== null) {
      const card = list.current?.querySelector<HTMLDetailsElement>(`[data-entry-id="${added}"]`);
      if (card) {
        card.open = true;
        card.querySelector('summary')?.focus();
      }
      pendingAddedItem.current = null;
    }
    pendingFocus.current?.focus();
    pendingFocus.current = null;
  }, [itemIds]);

  function move(from: number, direction: -1 | 1, button: HTMLButtonElement) {
    const to = from + direction;
    if (to < 0 || to >= value.length) return;

    const nextValues = [...value];
    const nextIds = [...itemIds];
    [nextValues[from], nextValues[to]] = [nextValues[to], nextValues[from]];
    [nextIds[from], nextIds[to]] = [nextIds[to], nextIds[from]];

    const canContinue = to + direction >= 0 && to + direction < value.length;
    pendingFocus.current = canContinue ? button : button.closest('details')?.querySelector('summary') ?? null;
    setItemIds(nextIds);
    onChange(nextValues);
  }

  function addItem() {
    const id = nextId.current++;
    pendingAddedItem.current = id;
    setQuery('');
    setMatches(null);
    setItemIds([...itemIds, id]);
    onChange([...value, blank(example)]);
  }

  function removeItem(index: number) {
    if (!confirm(`Remove item ${index + 1}? This is published only when you save.`)) return;
    setItemIds(itemIds.filter((_, itemIndex) => itemIndex !== index));
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
  }

  useEffect(() => {
    if (!entryToOpen) return;
    const entry = Array.from(list.current?.querySelectorAll<HTMLDetailsElement>(':scope > details') ?? [])
      .find(card => card.dataset.recordKey === entryToOpen);
    if (!entry) return;
    entry.open = true;
    entry.querySelector('summary')?.focus({ preventScroll: true });
    entry.scrollIntoView({ block: 'nearest' });
  }, [entryToOpen]);

  return (
    <section className="admin-array" ref={list}>
      <div className="admin-array-heading">
        <h3>{label(name)} <span>{value.length}</span></h3>
        <button type="button" className="admin-secondary" onClick={addItem}><Plus size={15}/> Add item</button>
      </div>
      {!path.includes('-') && (value.length >= 2 || !!query) && (
        <label className="studio-media-search admin-list-search">
          <Search size={17} aria-hidden />
          <input type="search" aria-label={`Search ${label(name).toLowerCase()}`} placeholder={`Search ${label(name).toLowerCase()}`} value={query} onChange={event => {
            const text = event.target.value;
            const filter = text.trim().toLowerCase();
            setQuery(text);
            setMatches(filter ? cards.filter(card => (typeof card.item === 'string' ? card.item : card.title).toLowerCase().includes(filter)).map(card => card.id) : null);
          }} />
        </label>
      )}
      {!value.length && <p className="admin-empty">No items yet.</p>}
      {matches && !cards.some(card => matches.includes(card.id)) && <p className="admin-empty" role="status">No matching items.</p>}
      {cards.map(({ id, item, index, title, publication }) => {
        const isText = typeof item === 'string';
        const record = typeof item === 'object' && !Array.isArray(item) ? item : null;
        const recordKey = record?.id ?? record?.slug;
        return (
          <details className="admin-entry" key={id} data-entry-id={id} data-record-key={typeof recordKey === 'string' ? recordKey : undefined} open={isText || undefined} hidden={!!matches && !matches.includes(id)}>
            <summary>{title}</summary>
            <div className="admin-entry-tools">
              <button type="button" disabled={index === 0} aria-label={`Move ${title} up`} onClick={event => move(index, -1, event.currentTarget)}><ChevronUp size={17}/></button>
              <button type="button" disabled={index === value.length - 1} aria-label={`Move ${title} down`} onClick={event => move(index, 1, event.currentTarget)}><ChevronDown size={17}/></button>
              <button type="button" className="admin-danger" onClick={() => removeItem(index)}><Trash2 size={15}/> Remove</button>
            </div>
            {publication && <button type="button" className="admin-secondary admin-linked-publication" onClick={() => editPublication?.(publication.id)}><BookOpen size={16} aria-hidden /> Edit publication record</button>}
            <Field
              name={isText ? 'Text' : 'Details'}
              value={item}
              template={example}
              path={`${path}-${id}`}
              notify={notify}
              library={library}
              hiddenFields={publication ? publicationFields : undefined}
              onChange={next => onChange(value.map((old, itemIndex) => itemIndex === index ? next : old))}
            />
          </details>
        );
      })}
    </section>
  );
}

function Field({name,value,template,onChange,notify,library,path,hiddenFields,publications,editPublication,entryToOpen}: FieldProps){

  const [uploading,setUploading]=useState(false);
  const applyUpload = useRef<typeof onChange | null>(null);

  useLayoutEffect(() => {
    applyUpload.current = onChange;
    return () => { applyUpload.current = null; };
  }, [onChange]);

  const inputId='field-'+path.replace(/[^a-z0-9-]/gi,'-');

  async function upload(file:File){setUploading(true);try{const f=new FormData();f.set('file',file);const r=await fetch('/api/admin/media',{method:'POST',body:f});const b=await r.json();if(!r.ok)throw new Error(b.error);const apply=applyUpload.current;apply?.(b.url);notify(apply?'Uploaded. Save changes to publish this file.':'Uploaded to the media library.');}catch(e){notify((e as Error).message);}finally{setUploading(false);}}

  if(typeof value==='string')return <div className={'admin-field'+(mediaField(name)?' admin-media-field':'')}><label htmlFor={inputId}>{label(name)}</label>{mediaField(name)&&value&&name!=='cvFile'&&<img className="admin-image-preview" src={value} alt={`${label(name)} preview`}/>} {(/^(desc|description|abstract|bibtex|heroBio|detail|goal|short|findings|limits)$/.test(name)||/^about-paragraphs-/.test(path))?<textarea id={inputId} rows={name==='bibtex'?7:4} value={value} onChange={e=>onChange(e.target.value)}/>:<input id={inputId} value={value} onChange={e=>onChange(e.target.value)}/>} {mediaField(name)&&<div className="admin-media-actions"><label className="admin-secondary admin-upload"><Upload size={15}/>{uploading?'Uploading…':'Upload file'}<input type="file" accept={name==='cvFile'?'.pdf':'.png,.jpg,.jpeg,.webp'} disabled={uploading} onChange={e=>{if(e.target.files?.[0])void upload(e.target.files[0]);e.target.value='';}}/></label>{library.length>0&&<select aria-label={`Choose ${label(name)} from library`} value="" onChange={e=>onChange(e.target.value)}><option value="">Choose existing file</option>{library.map(m=><option key={m.url} value={m.url}>{m.name}</option>)}</select>}{value&&<button type="button" className="admin-secondary" onClick={()=>onChange('')}><X size={14}/>Clear</button>}<span>PNG, JPG, WebP or PDF · up to 4 MB</span></div>}</div>;

  if (Array.isArray(value)) return <ArrayField {...{ name, value, template, onChange, notify, library, path, publications, editPublication, entryToOpen }} />;

  return <div className="admin-fields">{Object.entries(value).filter(([k])=>!hiddenFields?.includes(k)&&(path!=='profile'||k!=='cv')&&(!path.startsWith('researchDetails-')||!['pipelineImage','pipelineCaption','gallery'].includes(k))).map(([k,v])=><Field key={k} name={k} value={v} template={template&&!Array.isArray(template)&&typeof template==='object'?template[k]:undefined} path={`${path}-${k}`} onChange={next=>onChange({...value,[k]:next})} notify={notify} library={library}/>)}</div>;

}



const sidebarWidthKey = 'portfolio-admin-sidebar-width';
const minSidebarWidth = 220;
const maxSidebarWidth = 370;
const clampSidebarWidth = (width: number) => Math.min(maxSidebarWidth, Math.max(minSidebarWidth, Math.round(width)));

function SidebarResizeHandle({ sidebar, side }: { sidebar: RefObject<HTMLElement>; side: 'left' | 'right' }) {
  const [width, setWidth] = useState(254);
  const drag = useRef<{ pointerId: number; x: number; start: number; current: number } | null>(null);
  const direction = side === 'left' ? 1 : -1;

  useLayoutEffect(() => {
    const panel = sidebar.current;
    const workspace = panel?.parentElement;
    if (!panel || !workspace) return;

    try {
      const savedWidth = Number(localStorage.getItem(sidebarWidthKey));
      if (Number.isInteger(savedWidth) && savedWidth >= minSidebarWidth && savedWidth <= maxSidebarWidth) {
        workspace.style.setProperty('--admin-sidebar-preference', `${savedWidth}px`);
      }
    } catch {}

    function measure() {
      const actual = panel?.offsetWidth;
      if (actual) setWidth(actual);
    }
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [sidebar]);

  function applyWidth(value: number) {
    sidebar.current?.parentElement?.style.setProperty('--admin-sidebar-preference', `${value}px`);
    setWidth(value);
  }

  function persistWidth(value: number) {
    try { localStorage.setItem(sidebarWidthKey, String(value)); } catch {}
  }

  return (
    <div
      className="studio-sidebar-resize"
      role="separator"
      aria-label="Resize admin sidebar"
      aria-controls="admin-desktop-sidebar"
      aria-orientation="vertical"
      aria-valuemin={minSidebarWidth}
      aria-valuemax={maxSidebarWidth}
      aria-valuenow={width}
      aria-valuetext={`${width} pixels`}
      tabIndex={0}
      title="Drag to resize. Double-click to reset."
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || !sidebar.current) return;
        const start = sidebar.current.offsetWidth;
        drag.current = { pointerId: event.pointerId, x: event.clientX, start, current: start };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const active = drag.current;
        if (!active || active.pointerId !== event.pointerId) return;
        const next = clampSidebarWidth(active.start + direction * (event.clientX - active.x));
        if (next === active.current) return;
        active.current = next;
        applyWidth(next);
      }}
      onLostPointerCapture={event => {
        const active = drag.current;
        if (!active || active.pointerId !== event.pointerId) return;
        if (active.current !== active.start) persistWidth(active.current);
        drag.current = null;
      }}
      onDoubleClick={() => {
        const panel = sidebar.current;
        if (!panel) return;
        panel.parentElement?.style.removeProperty('--admin-sidebar-preference');
        try { localStorage.removeItem(sidebarWidthKey); } catch {}
        setWidth(panel.offsetWidth);
      }}
      onKeyDown={event => {
        const step = event.shiftKey ? 32 : 8;
        const arrows = { ArrowLeft: -step, ArrowRight: step };
        const delta = arrows[event.key as keyof typeof arrows];
        const actual = sidebar.current?.offsetWidth ?? width;
        const next = event.key === 'Home' ? minSidebarWidth : event.key === 'End' ? maxSidebarWidth :
          delta ? clampSidebarWidth(actual + direction * delta) : undefined;
        if (next === undefined) return;
        event.preventDefault();
        applyWidth(next);
        persistWidth(next);
      }}
    />
  );
}

export default function AdminEditor({initial}:{initial:{revision:number;content:PortfolioContent}}){

  const router=useRouter();const [content,setContent]=useState(initial.content),[revision,setRevision]=useState(initial.revision),[section,setSection]=useState('overview'),[saved,setSaved]=useState(JSON.stringify(initial.content)),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[media,setMedia]=useState<Media[]>([]),[navOpen,setNavOpen]=useState(false),[raw,setRaw]=useState('');

  const [sidebarSide, setSidebarSide] = useState<'left' | 'right'>('left');
  const desktopSidebar = useRef<HTMLElement>(null);
  const [entryToOpen, setEntryToOpen] = useState<string>();
  const sidebarAction = sidebarSide === 'left' ? 'Move sidebar to the right' : 'Move sidebar to the left';

  useEffect(() => {
    try {
      if (localStorage.getItem('portfolio-admin-sidebar-side') === 'right') setSidebarSide('right');
    } catch {}
  }, []);

  function toggleSidebarSide() {
    const next = sidebarSide === 'left' ? 'right' : 'left';
    setSidebarSide(next);
    try { localStorage.setItem('portfolio-admin-sidebar-side', next); } catch {}
  }

  const dirty=JSON.stringify(content)!==saved;const importing=useRef<HTMLInputElement>(null);const drawer=useRef<HTMLDialogElement>(null);const libraryUpload=useRef<HTMLInputElement>(null);const [navQuery,setNavQuery]=useState(''),[mediaQuery,setMediaQuery]=useState(''),[mediaFilter,setMediaFilter]=useState('all'),[mediaBusy,setMediaBusy]=useState(false);

  useEffect(()=>{const el=drawer.current;if(!el)return;if(navOpen){el.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;};}if(el.open)el.close();},[navOpen]);

  useEffect(()=>{const mq=matchMedia('(min-width:1001px)');const close=()=>{if(mq.matches)setNavOpen(false);};mq.addEventListener('change',close);return()=>mq.removeEventListener('change',close);},[]);

  useEffect(()=>{const before=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',before);return()=>window.removeEventListener('beforeunload',before);},[dirty]);

  async function loadMedia(){try{const r=await fetch('/api/admin/media',{cache:'no-store'});const b=await r.json();if(!r.ok)throw new Error(b.error);setMedia(b.items);}catch(e){setMessage((e as Error).message);}}

  useEffect(()=>{void loadMedia();},[]);

  useLayoutEffect(()=>{window.scrollTo({top:0});},[section]);

  async function save(){setBusy(true);setMessage('');const validation=contentSchema.safeParse(content);if(!validation.success){setMessage(validation.error.issues.slice(0,4).map(i=>`${i.path.join(' / ')}: ${i.message}`).join('\n'));setBusy(false);return;}try{const r=await fetch('/api/admin/content',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({content,revision})});const b=await r.json();if(!r.ok)throw new Error(b.error);setRevision(b.revision);setSaved(JSON.stringify(content));setMessage('Changes saved and published.');router.refresh();}catch(e){setMessage((e as Error).message);}finally{setBusy(false);}}

  function exportDraft(){const blob=new Blob([JSON.stringify({revision,content},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='portfolio-content.json';a.click();URL.revokeObjectURL(a.href);}

  async function importDraft(file:File){try{if(file.size>1000000)throw new Error('Import must be under 1 MB.');const input=JSON.parse(await file.text());const valid=contentSchema.safeParse(input.content??input);if(!valid.success)throw new Error('This file does not match the portfolio content structure.');if(confirm('Replace your current draft with the imported content?')){setContent(valid.data as PortfolioContent);setMessage('Imported into your draft. Review and save to publish.');}}catch(e){setMessage((e as Error).message);}}

  async function logout(){if(dirty&&!confirm('You have unsaved changes. Sign out anyway?'))return;await fetch('/api/admin/logout',{method:'POST'});router.replace('/admin/login');router.refresh();}

  async function removeMedia(item:Media){if(!confirm(`Permanently delete ${item.name}?`))return;if(JSON.stringify(content).includes(item.url)){setMessage('This file is in the current draft. Remove its references and save first.');return;}try{const r=await fetch('/api/admin/media',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:item.url})});const b=await r.json();if(!r.ok)throw new Error(b.error);setMedia(m=>m.filter(x=>x.url!==item.url));setMessage('File deleted.');}catch(e){setMessage((e as Error).message);}}

  function navigate(key:string, entry?:string){if(key==='advanced')setRaw(JSON.stringify(content,null,2));setSection(key);setEntryToOpen(entry);setNavOpen(false);setNavQuery('');setMessage('');if(key==='media')void loadMedia();}

  async function uploadToLibrary(file:File){setMediaBusy(true);try{const data=new FormData();data.set('file',file);const r=await fetch('/api/admin/media',{method:'POST',body:data});const b=await r.json();if(!r.ok)throw new Error(b.error);await loadMedia();setMessage('File uploaded. Select it from an image or document field.');}catch(e){setMessage((e as Error).message);}finally{setMediaBusy(false);}}

  const filteredMedia=media.filter(item=>item.name.toLowerCase().includes(mediaQuery.toLowerCase())&&(mediaFilter==='all'||(mediaFilter==='documents'?item.url.endsWith('.pdf'):!item.url.endsWith('.pdf'))));

  const navigation=(mobile=false)=><>

    <div className="studio-admin-logo"><span className="studio-admin-mark"><BookOpen size={20}/></span><div>Portfolio admin</div>{mobile&&<button className="studio-admin-close" aria-label="Close admin navigation" onClick={()=>setNavOpen(false)}><X size={20}/></button>}</div>

    <label className="studio-nav-search"><Search size={15}/><input aria-label={mobile?'Find mobile section':'Find section'} placeholder="Find a section" value={navQuery} onChange={e=>setNavQuery(e.target.value)}/></label>

    <nav aria-label={mobile?'Mobile admin sections':'Admin sections'}>{groups.map(group=>{const keys=group.keys.filter(key=>sectionTitle(key).toLowerCase().includes(navQuery.toLowerCase()));return keys.length?<div className="studio-nav-group" key={group.title}><p>{group.title}</p>{keys.map(key=>{const Icon=sectionIcons[key]||FileText;return <button key={key} aria-current={section===key?'page':undefined} onClick={()=>navigate(key)}><Icon size={17} strokeWidth={1.7}/><span>{sectionTitle(key)}</span>{key==='projectDetails'&&<small>{content.projectDetails.length}</small>}{key==='researchDetails'&&<small>{content.researchDetails.length}</small>}</button>;})}</div>:null;})}</nav>

    <div className="studio-admin-owner"><img src={content.profile.image} alt=""/><div><strong>{content.profile.name}</strong></div><button onClick={toggleSidebarSide} aria-label={sidebarAction} title={sidebarAction}>{sidebarSide==='left'?<PanelRight size={17} aria-hidden />:<PanelLeft size={17} aria-hidden />}</button><button onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button></div>

  </>;

  const stats=[{key:'projectDetails',title:'Projects',value:content.projectDetails.length,Icon:FolderKanban},{key:'researchDetails',title:'Research',value:content.researchDetails.length,Icon:FlaskConical},{key:'publications',title:'Publications',value:content.publications.length,Icon:BookOpen},{key:'media',title:'Media files',value:media.length,Icon:ImageIcon}];

  return <div className="admin-workspace admin-studio" data-sidebar-side={sidebarSide}>

    <aside id="admin-desktop-sidebar" className="studio-admin-sidebar" ref={desktopSidebar}>{navigation()}</aside>
    <SidebarResizeHandle sidebar={desktopSidebar} side={sidebarSide} />

    <dialog ref={drawer} id="admin-navigation-drawer" className="studio-admin-drawer" aria-label="Admin navigation" onCancel={()=>setNavOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setNavOpen(false);}}><div className="studio-admin-drawer-content">{navigation(true)}</div></dialog>

    <div className="studio-admin-body">

      <header className="admin-header"><button className="admin-menu" aria-label="Open admin navigation" aria-expanded={navOpen} aria-controls="admin-navigation-drawer" onClick={()=>setNavOpen(true)}><Menu size={21}/></button><div className="studio-admin-breadcrumb"><span>Workspace</span><span>/</span><strong>{sectionTitle(section)}</strong></div><div className="admin-header-actions"><span className={'studio-save-state'+(dirty?' is-dirty':'')} role="status"><i/>{dirty?'Unpublished':'Saved'}</span><ThemeToggle/><a href="/" target="_blank" rel="noopener noreferrer" className="admin-secondary studio-view-site" aria-label="View website"><ExternalLink size={16}/><span>View website</span></a><button className="admin-primary" aria-label="Save changes" aria-busy={busy} onClick={save} disabled={busy||!dirty}>{busy?<Loader2 className="studio-spin" size={16}/>:<Save size={16}/>}<span>{busy?'Saving…':'Save changes'}</span></button></div></header>

      <section className="admin-main"><div className="admin-page-heading"><h1>{sectionTitle(section)}</h1><div className="admin-page-state"><span className="studio-revision">Revision {revision}</span><span className="admin-mobile-draft" role="status">{dirty && "Unsaved changes"}</span></div></div>

      {message&&<div className={'admin-notice'+(/failed|invalid|unavailable|cannot|incorrect|does not match|conflict/i.test(message)?' is-error':'')} role={/failed|invalid|unavailable|cannot|incorrect|does not match|conflict/i.test(message)?'alert':'status'}><span>{message}</span><button aria-label="Dismiss notification" onClick={()=>setMessage('')}><X size={16}/></button></div>}

      {section==='overview'?<>

        <div className="studio-stat-grid">{stats.map(({key,title,value,Icon})=><button className="studio-stat-card" key={key} onClick={()=>navigate(key)}><span className="studio-stat-icon"><Icon size={21} strokeWidth={1.6}/></span><ArrowUpRight className="studio-stat-arrow" size={17}/><strong>{value}</strong><span>{title}</span></button>)}</div>

        <div className="studio-overview-grid"><section className="studio-profile-card"><div className="studio-card-heading"><h2>Profile</h2><button onClick={()=>navigate('profile')}>Edit profile <ArrowUpRight size={15}/></button></div><div className="studio-profile-summary"><img src={content.profile.image} alt={content.profile.name}/><div><span className={"studio-published"+(dirty?" is-dirty":"")}><i/>{dirty?"Draft":"Published"}</span><h3>{content.profile.name}</h3><p>{content.profile.role}</p><small>{content.profile.location}</small></div></div><div className="studio-profile-bottom"><span>{content.profile.email}</span><a href="/" target="_blank" rel="noopener noreferrer">View portfolio <ArrowUpRight size={16}/></a></div></section>

        <section className="studio-quick-card"><div className="studio-card-heading"><h2>Quick actions</h2></div>{[{key:'heroBio',name:'Edit introduction',Icon:FileText},{key:'projectDetails',name:'Manage projects',Icon:FolderKanban},{key:'media',name:'Upload media',Icon:Upload},{key:'advanced',name:'Back up content',Icon:Download}].map(({key,name,Icon})=><button className="studio-quick-action" key={key} onClick={()=>navigate(key)}><span><Icon size={18}/></span>{name}<ArrowRight size={16}/></button>)}</section></div>

        <section className="studio-project-list"><div className="studio-card-heading"><h2>Projects</h2><button onClick={()=>navigate('projectDetails')}>Manage all <ArrowUpRight size={15}/></button></div>{content.projectDetails.slice(0,4).map(project=><button className="studio-project-row" key={project.slug} onClick={()=>navigate('projectDetails',project.slug)}><img src={project.cover} alt=""/><div><strong>{project.name}</strong><span>{project.category}</span></div><span className="studio-project-tags">{project.technologies.slice(0,2).join(' · ')}</span><ArrowUpRight size={17}/></button>)}</section>

      </>:section==='media'?<><div className="studio-media-toolbar"><label className="studio-media-search"><Search size={17}/><input aria-label="Search media" placeholder="Search files" value={mediaQuery} onChange={e=>setMediaQuery(e.target.value)}/></label><select aria-label="Filter file type" value={mediaFilter} onChange={e=>setMediaFilter(e.target.value)}><option value="all">All files</option><option value="images">Images</option><option value="documents">Documents</option></select><button className="admin-primary" disabled={mediaBusy} onClick={()=>libraryUpload.current?.click()}>{mediaBusy?<Loader2 size={16} className="studio-spin"/>:<Upload size={16}/>} Upload files</button><input ref={libraryUpload} hidden type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={e=>{if(e.target.files?.[0])void uploadToLibrary(e.target.files[0]);e.target.value='';}}/></div><div className="admin-library">{filteredMedia.map(item=><article key={item.url}><a className="studio-file-preview" href={item.url} target="_blank" rel="noopener noreferrer">{item.url.endsWith('.pdf')?<FileText size={42}/>:<img src={item.url} alt={item.name}/>}</a><p title={item.name}>{item.name}</p><small>{Math.ceil(item.size/1024)} KB · {item.url.endsWith('.pdf')?'PDF':'Image'}</small><div><button className="admin-secondary" aria-label={`Copy link for ${item.name}`} onClick={()=>void navigator.clipboard.writeText(item.url).then(()=>setMessage('File link copied.')).catch(()=>setMessage('Open the file to copy its address.'))}><Copy size={15}/>Copy link</button><button className="admin-danger admin-secondary" aria-label={`Delete ${item.name}`} onClick={()=>void removeMedia(item)}><Trash2 size={15}/></button></div></article>)}</div>{!filteredMedia.length&&<div className="studio-empty-state"><span><ImageIcon size={30} strokeWidth={1.4}/></span><h2>{media.length?'No matching files':'No media files'}</h2>{!media.length&&<button className="admin-primary" onClick={()=>libraryUpload.current?.click()}><Plus size={16}/>Upload your first file</button>}</div>}</>:section==='advanced'?<div className="admin-advanced admin-form-panel"><div className="studio-backup-heading"><span className="studio-stat-icon"><Download size={22}/></span><div><h2>Content backup</h2></div></div><div className="admin-advanced-actions"><button className="admin-secondary" onClick={exportDraft}><Download size={16}/> Export draft</button><button className="admin-secondary" onClick={()=>importing.current?.click()}><Upload size={16}/> Import JSON</button><input ref={importing} type="file" accept="application/json,.json" hidden onChange={e=>{if(e.target.files?.[0])void importDraft(e.target.files[0]);e.target.value='';}}/></div><label htmlFor="raw-content">Content JSON</label><textarea id="raw-content" rows={20} value={raw} onChange={e=>setRaw(e.target.value)} spellCheck={false}/><button className="admin-secondary" onClick={()=>{try{const valid=contentSchema.safeParse(JSON.parse(raw));if(!valid.success)throw new Error(valid.error.issues.slice(0,3).map(i=>`${i.path.join('.')}: ${i.message}`).join('\n'));setContent(valid.data as PortfolioContent);setMessage('Draft updated. Review and save to publish.');}catch(e){setMessage((e as Error).message);}}}>Apply to draft</button></div>:<div className="admin-form-panel"><Field key={section} name={section} path={section} publications={section==='researchDetails'?content.publications:undefined} editPublication={id=>navigate('publications',id)} entryToOpen={entryToOpen} value={content[section as keyof PortfolioContent] as unknown as Value} template={defaultContent[section as keyof PortfolioContent] as unknown as Value} onChange={value=>setContent(c=>({...c,[section]:value}))} notify={msg=>{setMessage(msg);void loadMedia();}} library={media}/></div>}



      </section>

    </div>

  </div>;

}
