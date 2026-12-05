import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {load} from './modules.mjs';
const {defaultContent}=load('lib/content-defaults.ts');
const {contentSchema}=load('lib/content-validation.ts');
const {refreshAcademicContent}=load('lib/academic-refresh.ts');
const {publicationForResearch}=load('lib/research-publications.ts');
const {mediaDisplayName,uploadFilename}=load('lib/media.ts');
const {documentUrls}=load('lib/pdf-links.ts');
const clone=()=>structuredClone(defaultContent);

test('older snapshots retain the CV selection and get a default research PDF field',()=>{
  const saved=clone();
  delete saved.profile.researchFile;
  saved.profile.cvFile='https://example.com/cv.pdf';
  const validated=contentSchema.parse(saved);
  assert.equal(validated.profile.cvFile,'https://example.com/cv.pdf');
  assert.equal(validated.profile.researchFile,'/research.pdf');
  validated.profile.researchFile='mailto:example@example.com';
  assert.equal(contentSchema.safeParse(validated).success,false);
});

test('publish revisions invalidate document links and signed external URLs stay intact',async()=>{
  const blob='https://portfolio.public.blob.vercel-storage.com/portfolio/research.pdf';
  const first=await documentUrls(blob,'research',5);
  const next=await documentUrls(blob,'research',6);
  assert.notEqual(first.preview,next.preview);
  assert.equal(new URL(next.preview).searchParams.get('download'),null);
  assert.equal(new URL(next.download).searchParams.get('download'),'1');
  const fallback=await documentUrls('','cv',6);
  assert.match(fallback.preview,/^\/cv\.pdf\?v=6/);
  assert.match(fallback.download,/&download=1/);
  const signed='https://example.com/file.pdf?signature=keep';
  assert.deepEqual(await documentUrls(signed,'cv',6),{preview:signed,download:signed});
});

test('uploaded media keeps a readable name while storage keys stay unique and legacy names still work',()=>{
  const first=uploadFilename('C:\\Downloads\\Project Cover.PNG','png');
  assert.match(first,/^project-cover--[a-f0-9-]{36}\.png$/);
  assert.notEqual(first,uploadFilename('Project Cover.PNG','png'));
  assert.equal(mediaDisplayName(first),'project-cover.png');
  assert.equal(mediaDisplayName('123e4567-e89b-42d3-a456-426614174000.png'),'123e4567-e89b-42d3-a456-426614174000.png');
});

test('project identities remain attached to their own repositories after list edits',()=>{
  const expected={diganta:'diganta','cv-banao-app':'cv-banao','my-portfolio':'nahin-portfolio',todo_app:'start-to-do',abohawa:'abohawa',normalcalculator:'simple-calculator',converter:'unit-converter'};
  for(const [repository,slug] of Object.entries(expected)){
    const project=defaultContent.projectDetails.find(p=>p.githubLink.toLowerCase().endsWith('/'+repository));
    assert.ok(project,repository);
    assert.equal(project.slug,slug);
    assert.match(project.cover,new RegExp(`^/covers/${slug}\\.(?:jpg|jpeg|png|webp)$`));
    assert.equal(project.pipelineImage,`/pipelines/${slug}.svg`);
  }
});

test('every project cover resolves to an existing bundled image',async()=>{
  for(const project of defaultContent.projectDetails.filter(project=>project.cover)){
    const bytes=await fs.readFile(path.join('public',project.cover));
    assert.ok(bytes.length>0,project.cover);
    const jpeg=bytes[0]===0xff&&bytes[1]===0xd8;
    const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const webp=bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
    assert.ok(jpeg||png||webp,`${project.cover} must contain a supported image`);
  }
});
test('bundled content satisfies the editable schema, including optional award links',()=>assert.equal(contentSchema.safeParse(defaultContent).success,true));
test('older research snapshots gain editable findings and limitations without overwriting edits',()=>{
  const saved=clone();
  const study=saved.researchDetails.find(entry=>entry.slug==='ai-awareness');
  delete study.findings;
  delete study.limits;
  const migrated=refreshAcademicContent(contentSchema.parse(saved));
  const editable=migrated.researchDetails.find(entry=>entry.slug==='ai-awareness');
  assert.match(editable.findings,/0\.8505/);
  assert.ok(editable.limits);
  editable.findings='Revised study findings';
  editable.limits='';
  const reread=refreshAcademicContent(contentSchema.parse(migrated)).researchDetails.find(entry=>entry.slug==='ai-awareness');
  assert.equal(reread.findings,'Revised study findings');
  assert.equal(reread.limits,'');
});
test('older saved content receives the academic refresh only once',()=>{
  const legacy=clone();
  delete legacy.academicUpdate;
  legacy.projectDetails=legacy.projectDetails.filter(entry=>entry.slug!=='talkie');
  legacy.projectDetails.find(entry=>entry.slug==='diganta').demo='https://old.example';
  const refreshed=refreshAcademicContent(contentSchema.parse(legacy));
  assert.ok(refreshed.projectDetails.some(entry=>entry.slug==='talkie'));
  assert.equal(refreshed.projectDetails.find(entry=>entry.slug==='diganta').demo,'https://diganta.kodofact.com');
  refreshed.projectDetails=refreshed.projectDetails.filter(entry=>entry.slug!=='talkie');
  assert.equal(refreshAcademicContent(refreshed),refreshed);
});
test('saved publication edits remain the source for linked research after migration and reordering',()=>{
  const legacy=clone();
  delete legacy.academicUpdate;
  legacy.publications.reverse();
  const edited=legacy.publications.find(entry=>entry.id==='p2');
  edited.title='Revised study title';
  edited.status='Accepted';
  edited.abstract='Revised study abstract.';
  const updated=refreshAcademicContent(contentSchema.parse(legacy));
  assert.deepEqual(publicationForResearch('nutrisight',updated.publications),edited);
  assert.equal(publicationForResearch('ai-assisted-parenting',updated.publications),undefined);
  assert.equal(publicationForResearch('nutrisight',[]),undefined);
});
test('rejects executable and protocol-relative URLs in nested content',()=>{for(const bad of ['javascript:alert(1)','//evil.example/a','data:text/html,test','/\\evil.example']){const c=clone();c.projectDetails[0].gallery=[{image:bad,caption:'x'}];assert.equal(contentSchema.safeParse(c).success,false);}});
test('rejects duplicate and invalid detail slugs',()=>{const c=clone();c.projectDetails[1].slug=c.projectDetails[0].slug;assert.equal(contentSchema.safeParse(c).success,false);c.projectDetails[1].slug='../test';assert.equal(contentSchema.safeParse(c).success,false);});
test('research entries cannot shadow the PDF document route',()=>{const c=clone();c.researchDetails[0].slug='document';assert.equal(contentSchema.safeParse(c).success,false);});
test('owner can delete every list entry and add a valid project',()=>{const c=clone();for(const k of Object.keys(c))if(Array.isArray(c[k]))c[k]=[];assert.equal(contentSchema.safeParse(c).success,true);c.projectDetails=[{...defaultContent.projectDetails[0],slug:'new-project'}];assert.equal(contentSchema.safeParse(c).success,true);});
test('configured workflow assets exist',async()=>{for(const x of [...defaultContent.projectDetails,...defaultContent.researchDetails].filter(x=>x.pipelineImage)){const b=await fs.readFile(path.join('public',x.pipelineImage));assert.match(b.toString(),/role="img"/);assert.match(b.toString(),/<desc/);}});
test('atomic local saves reject a stale revision without overwriting published data',async()=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'portfolio-store-test-'));process.env.PORTFOLIO_LOCAL_DATA_DIR=dir;const {readSnapshot,saveSnapshot}=load('lib/content-store.ts');try{const initial=await readSnapshot();assert.equal(initial.revision,0);const c=clone();c.heroBio='Test content';assert.equal(await saveSnapshot(c,0),1);await assert.rejects(()=>saveSnapshot(clone(),0),/CONFLICT/);assert.equal((await readSnapshot()).content.heroBio,'Test content');const results=await Promise.allSettled([saveSnapshot(c,1),saveSnapshot(c,1)]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);}finally{delete process.env.PORTFOLIO_LOCAL_DATA_DIR;await fs.rm(dir,{recursive:true,force:true});}});
