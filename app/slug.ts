/** Links the site already uses after #donate/. */
const reserved = ["surgery", "general"];
/** “Fanta & Rumi” becomes fanta-rumi. */
export function slugify(name: string, fallback: string) {
  const text = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-+|-+$/g, "");
  return text || fallback;
}
/** Adds -2, -3 and so on when another listing already has the name. */
export function freeSlug(base: string, taken: Iterable<string>) {
  const used = new Set([...reserved, ...taken]);
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = base + "-" + n;
  return slug;
}
/** What goes after #cat/, #case/, #sponsor/ and #donate/. */
export const linkOf = (c: { id: string; slug?: string }) => c.slug || c.id;
/** Finds a listing by its name link, or by the id in an older link. */
export const byLink = <T extends { id: string; slug?: string }>(
  items: T[],
  link: string,
) => items.find((c) => c.slug === link) ?? items.find((c) => c.id === link);
