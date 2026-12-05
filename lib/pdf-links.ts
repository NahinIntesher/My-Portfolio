import { stat } from "node:fs/promises";
import path from "node:path";

const bundledPdfs = { cv: "/cv.pdf", research: "/research.pdf" } as const;

export async function documentUrls(source: string, kind: keyof typeof bundledPdfs, revision: number) {
  const fallback = bundledPdfs[kind];
  const selected = source || fallback;
  const sameOrigin = selected.startsWith("/") && !selected.startsWith("//");
  const url = new URL(selected, "https://portfolio.invalid");
  const isBlob = url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  if (!sameOrigin && !isBlob) return { preview: selected, download: selected };

  const isBundled = Object.values(bundledPdfs).some(file => file === url.pathname);
  let version = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || "";
  if (isBundled && process.env.NODE_ENV === "development") {
    const file = await stat(path.join(process.cwd(), "public", path.basename(url.pathname))).catch(() => null);
    if (file) version = String(file.mtimeMs);
  }

  url.searchParams.set("v", [revision, version].filter(String).join("-"));
  url.searchParams.delete("download");
  const format = (value: URL) => sameOrigin ? value.pathname + value.search + value.hash : value.href;
  const preview = format(url);
  if (isBundled || isBlob) url.searchParams.set("download", "1");
  return { preview, download: format(url) };
}
