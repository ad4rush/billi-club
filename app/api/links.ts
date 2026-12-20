import { initialCases } from "./cases/records";
import { initialCats } from "./cats/profiles";
import { freeSlug, slugify } from "../slug";

/**
 * Picks the name used in a listing's link. Cats, treatments and surgeries share one
 * set of names because #donate/ serves all of them.
 */
export async function nameLink(
  DB: D1Database,
  id: string,
  name: string,
  fallback: string,
) {
  const { results } = await DB.prepare(
    `SELECT id,json_extract(profile,'$.slug') AS slug FROM cats
     UNION ALL SELECT id,json_extract(record,'$.slug') FROM cases`,
  ).all<{ id: string; slug: string | null }>();
  return freeSlug(slugify(name, fallback), [
    ...[...initialCats, ...initialCases].map((c) => c.id),
    ...results
      .filter((r) => r.id !== id)
      .flatMap((r) => (r.slug ? [r.id, r.slug] : [r.id])),
  ]);
}
