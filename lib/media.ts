import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { list } from '@vercel/blob';
export const uploadDirectory=() => path.join(process.cwd(),'public','uploads');
export type MediaItem = { url:string; name:string; size:number };

export function uploadFilename(original: string, extension: string) {
  const stem = path.parse(path.win32.basename(original)).name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 72).replace(/^-|-$/g, '') || 'upload';
  return `${stem}--${randomUUID()}.${extension}`;
}

export function mediaDisplayName(filename: string) {
  return filename.replace(/--[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}(?=\.[a-z]+$)/i, '');
}

export async function mediaItems():Promise<MediaItem[]> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    let cursor:string|undefined; const items:(MediaItem & { uploadedAt:number })[]=[];
    do { const page=await list({prefix:'portfolio/',cursor,limit:1000}); items.push(...page.blobs.map(b=>({url:b.url,name:mediaDisplayName(path.posix.basename(b.pathname)),size:b.size,uploadedAt:b.uploadedAt.getTime()}))); cursor=page.hasMore?page.cursor:undefined; } while(cursor);
    return items.sort((a,b)=>b.uploadedAt-a.uploadedAt).map(({ uploadedAt: _uploadedAt, ...item }) => item);
  }
  if (process.env.VERCEL) throw new Error('Connect Vercel Blob first.');
  try {
    const files=await fs.readdir(uploadDirectory(), { withFileTypes:true });
    const items=await Promise.all(files.filter(file=>file.isFile()&&/^[a-z0-9.-]+$/i.test(file.name)).map(async file=>{
      const { size, mtimeMs }=await fs.stat(path.join(uploadDirectory(),file.name));
      return { name:mediaDisplayName(file.name), url:'/uploads/'+file.name, size, mtimeMs };
    }));
    return items.sort((a,b)=>b.mtimeMs-a.mtimeMs).map(({ mtimeMs: _mtimeMs, ...item }) => item);
  }
  catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}
}
export function fileType(bytes:Buffer) {
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {ext:'png',mime:'image/png'};
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return {ext:'jpg',mime:'image/jpeg'};
  if(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP')return {ext:'webp',mime:'image/webp'};
  if(bytes.subarray(0,5).toString()==='%PDF-')return {ext:'pdf',mime:'application/pdf'};
  return null;
}
