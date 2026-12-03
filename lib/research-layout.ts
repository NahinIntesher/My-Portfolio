export const researchLayouts = [
  { id: "journal", label: "Journal" },
  { id: "archive", label: "University Archive" },
  { id: "fieldbook", label: "Fieldbook" },
] as const;

export function researchLayout(value: string | string[] | undefined) {
  return researchLayouts.find(layout => layout.id === value)?.id;
}
