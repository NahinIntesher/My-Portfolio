'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';

import Link from 'next/link';

import { useRouter } from 'next/navigation';

import { Save, Upload, Trash2, Plus, ExternalLink, LogOut, Image as ImageIcon, Download, FileText, Menu, X, LayoutDashboard, UserRound, FlaskConical, FolderKanban, GraduationCap, BookOpen, Award, Code2, Compass, Activity, ContactRound, Settings2, ArrowUpRight, ArrowRight, Search, Copy, Loader2, PanelLeft, PanelRight, type LucideIcon } from 'lucide-react';

import ThemeToggle from '@/components/ThemeToggle';

import { defaultContent,type PortfolioContent } from '@/lib/content-defaults';

import { contentSchema } from '@/lib/content-validation';
import AdminField, { fieldLabel, type Media, type Value } from './AdminFields';



const titles:Record<string,string>={profile:'Profile & contact',heroBio:'Homepage bio',about:'About',researchInterests:'Research interests',research:'Research source',researchDetails:'Research',projectDetails:'Projects',publications:'Publications',education:'Education',teaching:'Teaching',teachingInterests:'Teaching interests',skills:'Skills',achievements:'Achievements',competitiveProgramming:'Programming profiles',reference:'Academic reference',now:'Current activity',routes:'Navigation'};

const groups=[

  {title:'Workspace',keys:['overview']},

  {title:'Portfolio',keys:['profile','heroBio','about','projectDetails']},

  {title:'Academic',keys:['researchDetails','researchInterests','publications','education','teaching','teachingInterests']},

  {title:'Experience',keys:['skills','achievements','competitiveProgramming','reference','now']},

  {title:'Manage',keys:['routes','media','advanced']},

];

const sectionIcons:Record<string,LucideIcon>={overview:LayoutDashboard,profile:UserRound,heroBio:FileText,about:ContactRound,projectDetails:FolderKanban,researchDetails:FlaskConical,researchInterests:Compass,publications:BookOpen,education:GraduationCap,teaching:GraduationCap,teachingInterests:BookOpen,skills:Code2,achievements:Award,competitiveProgramming:Code2,reference:ContactRound,now:Activity,routes:Compass,media:ImageIcon,advanced:Settings2};

const sectionTitle=(key:string)=>key==='overview'?'Overview':key==='media'?'Media library':key==='advanced'?'Backup & import':titles[key]||fieldLabel(key);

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

type Confirmation = {
  title: string;
  detail: string;
  actionLabel: string;
  destructive?: boolean;
  run: () => Promise<void>;
};

function ConfirmAction({ confirmation, onClose }: { confirmation: Confirmation; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const detail = useId();

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    modal.showModal();
    modal.querySelector('button')?.focus();
    return () => { if (modal.open) modal.close(); };
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog ref={dialog} className="studio-record-dialog studio-confirm-dialog" aria-labelledby={title} aria-describedby={detail} onCancel={event => {
      event.preventDefault();
      close();
    }}>
      <div className="studio-record-frame">
        <header className="studio-record-header"><h2 id={title}>{confirmation.title}</h2></header>
        <div className="studio-record-body"><p id={detail}>{confirmation.detail}</p></div>
        <footer className="studio-record-footer">
          <div className="studio-record-save">
            <button type="button" className="admin-secondary" onClick={close}>Cancel</button>
            <button type="button" className={confirmation.destructive ? 'admin-secondary admin-danger' : 'admin-primary'} onClick={() => {
              close();
              void confirmation.run();
            }}>{confirmation.actionLabel}</button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

export default function AdminEditor({initial}:{initial:{revision:number;content:PortfolioContent}}){

  const router=useRouter();const [content,setContent]=useState(initial.content),[revision,setRevision]=useState(initial.revision),[section,setSection]=useState('overview'),[saved,setSaved]=useState(JSON.stringify(initial.content)),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[media,setMedia]=useState<Media[]>([]),[navOpen,setNavOpen]=useState(false),[raw,setRaw]=useState('');

  const [sidebarSide, setSidebarSide] = useState<'left' | 'right'>('left');
  const desktopSidebar = useRef<HTMLElement>(null);
  const [entryToOpen, setEntryToOpen] = useState<string>();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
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

  function requestPublish() {
    if (busy || !dirty) return;
    setConfirmation({ title:'Publish changes?', detail:'All changes in your draft, including removals, will go live on your portfolio.', actionLabel:'Publish now', run:save });
  }

  function validateSection(value: Value) {
    const result = contentSchema.safeParse({ ...content, [section]: value });
    if (result.success) return '';
    return result.error.issues.filter(issue => issue.path[0] === section).slice(0, 3).map(issue => {
      const field = issue.path.at(-1);
      return typeof field === 'string' && field !== section ? `${fieldLabel(field)}: ${issue.message}` : issue.message;
    }).join('\n');
  }

  function exportDraft(){const blob=new Blob([JSON.stringify({revision,content},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='portfolio-content.json';a.click();URL.revokeObjectURL(a.href);}

  async function importDraft(file:File){try{if(file.size>1000000)throw new Error('Import must be under 1 MB.');const input=JSON.parse(await file.text());const valid=contentSchema.safeParse(input.content??input);if(!valid.success)throw new Error('This file does not match the portfolio content structure.');if(confirm('Replace your current draft with the imported content?')){setContent(valid.data as PortfolioContent);setMessage('Imported into your draft. Review and save to publish.');}}catch(e){setMessage((e as Error).message);}}

  async function logout(){if(dirty&&!confirm('You have unsaved changes. Sign out anyway?'))return;await fetch('/api/admin/logout',{method:'POST'});router.replace('/admin/login');router.refresh();}

  function requestMediaDeletion(item: Media) {
    if (JSON.stringify(content).includes(item.url)) {
      setMessage('This file is in use. Remove it from the relevant record and publish that change first.');
      return;
    }
    setConfirmation({
      title: 'Delete file?',
      detail: `Permanently delete ${item.name} from Media library?`,
      actionLabel: 'Delete file',
      destructive: true,
      async run() {
        try {
          const response = await fetch('/api/admin/media', { method:'DELETE', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ url:item.url }) });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          setMedia(items => items.filter(file => file.url !== item.url));
          setMessage('File deleted.');
        } catch (error) {
          setMessage((error as Error).message);
        }
      },
    });
  }

  function navigate(key:string, entry?:string){if(key==='advanced')setRaw(JSON.stringify(content,null,2));setSection(key);setEntryToOpen(entry);setNavOpen(false);setNavQuery('');setMessage('');if(key==='media')void loadMedia();}

  async function uploadToLibrary(file: File) {
    setMediaBusy(true);
    try {
      const data = new FormData();
      data.set('file', file);
      const response = await fetch('/api/admin/media', { method:'POST', body:data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const item: Media = result;
      setMedia(items => [item, ...items.filter(existing => existing.url !== item.url)]);
      setMediaQuery('');
      setMediaFilter('all');
      setMessage(`${item.name} added to Media library.`);
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setMediaBusy(false);
    }
  }

  const filteredMedia=media.filter(item=>item.name.toLowerCase().includes(mediaQuery.toLowerCase())&&(mediaFilter==='all'||(mediaFilter==='documents'?item.url.endsWith('.pdf'):!item.url.endsWith('.pdf'))));

  const navigation=(mobile=false)=><>

    <div className="studio-admin-logo"><span className="studio-admin-mark"><BookOpen size={20}/></span><div>Portfolio admin</div>{mobile&&<button className="studio-admin-close" aria-label="Close admin navigation" onClick={()=>setNavOpen(false)}><X size={20}/></button>}</div>

    <label className="studio-nav-search"><Search size={15}/><input aria-label={mobile?'Find mobile section':'Find section'} placeholder="Find a section" value={navQuery} onChange={e=>setNavQuery(e.target.value)}/></label>

    <nav aria-label={mobile?'Mobile admin sections':'Admin sections'}>{groups.map(group=>{const keys=group.keys.filter(key=>sectionTitle(key).toLowerCase().includes(navQuery.toLowerCase()));return keys.length?<div className="studio-nav-group" key={group.title}><p>{group.title}</p>{keys.map(key=>{const Icon=sectionIcons[key]||FileText;return <button key={key} aria-current={section===key?'page':undefined} onClick={()=>navigate(key)}><Icon size={17} strokeWidth={1.7}/><span>{sectionTitle(key)}</span>{key==='projectDetails'&&<small>{content.projectDetails.length}</small>}{key==='researchDetails'&&<small>{content.researchDetails.length}</small>}</button>;})}</div>:null;})}</nav>

    <div className="studio-admin-owner"><img src={content.profile.image} alt=""/><div><strong>{content.profile.name}</strong></div><button onClick={toggleSidebarSide} aria-label={sidebarAction} title={sidebarAction}>{sidebarSide==='left'?<PanelRight size={17} aria-hidden />:<PanelLeft size={17} aria-hidden />}</button><button onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button></div>

  </>;

  const stats=[{key:'projectDetails',title:'Projects',value:content.projectDetails.length,Icon:FolderKanban},{key:'researchDetails',title:'Research',value:content.researchDetails.length,Icon:FlaskConical},{key:'publications',title:'Publications',value:content.publications.length,Icon:BookOpen},{key:'media',title:'Media files',value:media.length,Icon:ImageIcon}];

  return <div className="admin-workspace admin-studio" data-sidebar-side={sidebarSide}>
    {confirmation && <ConfirmAction confirmation={confirmation} onClose={() => setConfirmation(null)} />}

    <aside id="admin-desktop-sidebar" className="studio-admin-sidebar" ref={desktopSidebar}>{navigation()}</aside>
    <SidebarResizeHandle sidebar={desktopSidebar} side={sidebarSide} />

    <dialog ref={drawer} id="admin-navigation-drawer" className="studio-admin-drawer" aria-label="Admin navigation" onCancel={()=>setNavOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setNavOpen(false);}}><div className="studio-admin-drawer-content">{navigation(true)}</div></dialog>

    <div className="studio-admin-body">

      <header className="admin-header"><button className="admin-menu" aria-label="Open admin navigation" aria-expanded={navOpen} aria-controls="admin-navigation-drawer" onClick={()=>setNavOpen(true)}><Menu size={21}/></button><div className="studio-admin-breadcrumb"><span>Workspace</span><span>/</span><strong>{sectionTitle(section)}</strong></div><div className="admin-header-actions"><span className={'studio-save-state'+(dirty?' is-dirty':'')} role="status"><i/>{dirty?'Unpublished':'Saved'}</span><ThemeToggle/><a href="/" target="_blank" rel="noopener noreferrer" className="admin-secondary studio-view-site" aria-label="View website"><ExternalLink size={16}/><span>View website</span></a><button className="admin-primary" aria-label="Publish changes" aria-busy={busy} onClick={requestPublish} disabled={busy||!dirty}>{busy?<Loader2 className="studio-spin" size={16}/>:<Save size={16}/>}<span>{busy?'Publishing…':'Publish changes'}</span></button></div></header>

      <section className="admin-main"><div className="admin-page-heading"><h1>{sectionTitle(section)}</h1><div className="admin-page-state"><span className="studio-revision">Revision {revision}</span><span className="admin-mobile-draft" role="status">{dirty && "Unsaved changes"}</span></div></div>

      {message&&<div className={'admin-notice'+(/failed|invalid|unavailable|cannot|incorrect|does not match|conflict/i.test(message)?' is-error':'')} role={/failed|invalid|unavailable|cannot|incorrect|does not match|conflict/i.test(message)?'alert':'status'}><span>{message}</span><button aria-label="Dismiss notification" onClick={()=>setMessage('')}><X size={16}/></button></div>}

      {section==='overview'?<>

        <div className="studio-stat-grid">{stats.map(({key,title,value,Icon})=><button className="studio-stat-card" key={key} onClick={()=>navigate(key)}><span className="studio-stat-icon"><Icon size={21} strokeWidth={1.6}/></span><ArrowUpRight className="studio-stat-arrow" size={17}/><strong>{value}</strong><span>{title}</span></button>)}</div>

        <div className="studio-overview-grid"><section className="studio-profile-card"><div className="studio-card-heading"><h2>Profile</h2><button onClick={()=>navigate('profile')}>Edit profile <ArrowUpRight size={15}/></button></div><div className="studio-profile-summary"><img src={content.profile.image} alt={content.profile.name}/><div><span className={"studio-published"+(dirty?" is-dirty":"")}><i/>{dirty?"Draft":"Published"}</span><h3>{content.profile.name}</h3><p>{content.profile.role}</p><small>{content.profile.location}</small></div></div><div className="studio-profile-bottom"><span>{content.profile.email}</span><a href="/" target="_blank" rel="noopener noreferrer">View portfolio <ArrowUpRight size={16}/></a></div></section>

        <section className="studio-quick-card"><div className="studio-card-heading"><h2>Quick actions</h2></div>{[{key:'heroBio',name:'Edit introduction',Icon:FileText},{key:'projectDetails',name:'Manage projects',Icon:FolderKanban},{key:'media',name:'Upload media',Icon:Upload},{key:'advanced',name:'Back up content',Icon:Download}].map(({key,name,Icon})=><button className="studio-quick-action" key={key} onClick={()=>navigate(key)}><span><Icon size={18}/></span>{name}<ArrowRight size={16}/></button>)}</section></div>

        <section className="studio-project-list"><div className="studio-card-heading"><h2>Projects</h2><button onClick={()=>navigate('projectDetails')}>Manage all <ArrowUpRight size={15}/></button></div>{content.projectDetails.slice(0,4).map(project=><button className="studio-project-row" key={project.slug} onClick={()=>navigate('projectDetails',project.slug)}><img src={project.cover} alt=""/><div><strong>{project.name}</strong><span>{project.category}</span></div><span className="studio-project-tags">{project.technologies.slice(0,2).join(' · ')}</span><ArrowUpRight size={17}/></button>)}</section>

      </>:section==='media'?<><p className="studio-media-help">Uploaded files appear here. To reuse a file, select it from Media library in an image or document field.</p><div className="studio-media-toolbar"><label className="studio-media-search"><Search size={17}/><input aria-label="Search media" placeholder="Search files" value={mediaQuery} onChange={e=>setMediaQuery(e.target.value)}/></label><select aria-label="Filter file type" value={mediaFilter} onChange={e=>setMediaFilter(e.target.value)}><option value="all">All files</option><option value="images">Images</option><option value="documents">Documents</option></select><button className="admin-primary" disabled={mediaBusy} onClick={()=>libraryUpload.current?.click()}>{mediaBusy?<Loader2 size={16} className="studio-spin"/>:<Upload size={16}/>} Upload files</button><input ref={libraryUpload} hidden type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={e=>{if(e.target.files?.[0])void uploadToLibrary(e.target.files[0]);e.target.value='';}}/></div><div className="admin-library">{filteredMedia.map(item=><article key={item.url}><a className="studio-file-preview" href={item.url} target="_blank" rel="noopener noreferrer">{item.url.endsWith('.pdf')?<FileText size={42}/>:<img src={item.url} alt={item.name}/>}</a><p title={item.name}>{item.name}</p><small>{Math.ceil(item.size/1024)} KB · {item.url.endsWith('.pdf')?'PDF':'Image'}</small><div><button className="admin-secondary" aria-label={`Copy link for ${item.name}`} onClick={()=>void navigator.clipboard.writeText(item.url).then(()=>setMessage('File link copied.')).catch(()=>setMessage('Open the file to copy its address.'))}><Copy size={15}/>Copy link</button><button className="admin-danger admin-secondary" aria-label={`Delete ${item.name}`} onClick={()=>requestMediaDeletion(item)}><Trash2 size={15}/></button></div></article>)}</div>{!filteredMedia.length&&<div className="studio-empty-state"><span><ImageIcon size={30} strokeWidth={1.4}/></span><h2>{media.length?'No matching files':'No media files'}</h2>{!media.length&&<button className="admin-primary" onClick={()=>libraryUpload.current?.click()}><Plus size={16}/>Upload your first file</button>}</div>}</>:section==='advanced'?<div className="admin-advanced admin-form-panel"><div className="studio-backup-heading"><span className="studio-stat-icon"><Download size={22}/></span><div><h2>Content backup</h2></div></div><div className="admin-advanced-actions"><button className="admin-secondary" onClick={exportDraft}><Download size={16}/> Export draft</button><button className="admin-secondary" onClick={()=>importing.current?.click()}><Upload size={16}/> Import JSON</button><input ref={importing} type="file" accept="application/json,.json" hidden onChange={e=>{if(e.target.files?.[0])void importDraft(e.target.files[0]);e.target.value='';}}/></div><label htmlFor="raw-content">Content JSON</label><textarea id="raw-content" rows={20} value={raw} onChange={e=>setRaw(e.target.value)} spellCheck={false}/><button className="admin-secondary" onClick={()=>{try{const valid=contentSchema.safeParse(JSON.parse(raw));if(!valid.success)throw new Error(valid.error.issues.slice(0,3).map(i=>`${i.path.join('.')}: ${i.message}`).join('\n'));setContent(valid.data as PortfolioContent);setMessage('Draft updated. Review and save to publish.');}catch(e){setMessage((e as Error).message);}}}>Apply to draft</button></div>:<div className="admin-form-panel"><AdminField key={section} name={section} path={section} validate={validateSection} publications={section==='researchDetails'?content.publications:undefined} editPublication={id=>navigate('publications',id)} entryToOpen={entryToOpen} value={content[section as keyof PortfolioContent] as unknown as Value} template={defaultContent[section as keyof PortfolioContent] as unknown as Value} onChange={value=>setContent(c=>({...c,[section]:value}))} notify={msg=>{setMessage(msg);void loadMedia();}} library={media}/></div>}



      </section>

    </div>

  </div>;

}
