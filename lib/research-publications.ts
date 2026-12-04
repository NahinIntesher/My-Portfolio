import type { Publication } from "./data";

const publicationIds = new Map([
  ["ai-awareness", "p1"],
  ["nutrisight", "p2"],
  ["mcp-security", "p3"],
  ["int8-quantization", "p4"],
]);

export function publicationForResearch(slug: string, publications: readonly Publication[]) {
  const id = publicationIds.get(slug);
  return id ? publications.find(publication => publication.id === id) : undefined;
}

export function researchSlugForPublication(id: string) {
  for (const [slug, publicationId] of publicationIds) {
    if (id === publicationId) return slug;
  }
}
