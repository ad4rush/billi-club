import { canWrite, identity, onSites } from "../auth";
import { initialCats } from "./profiles";
import { deletePhotos, hasPhoto, isUpload, servePhoto } from "../photos";
import { nameLink } from "../links";
import { env } from "cloudflare:workers";
import { z } from "zod";
const { DB } = env as unknown as { DB: D1Database };
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
type Row = { id: string; profile: string; edited: number };
// Starter profiles come from the code, so deleting one leaves this marker behind.
const deleted = '{"status":"deleted","images":[]}';
function profileFor(row: Row) {
  const p = JSON.parse(row.profile);
  const images: string[] = p.images ?? [
    "/api/cats?photo=" + row.id + "&v=" + row.edited,
  ];
  return { ...p, images, image: images[0] || "", id: row.id };
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams,
    id = params.get("photo"),
    asset = params.get("asset");
  const { editor, signedIn } = await identity(req);
  if (id) {
    const field =
      params.get("preview") === "1"
        ? "COALESCE(p.thumbnail, p.photo)"
        : "p.photo";
    const sql = asset
      ? "SELECT " +
        field +
        " AS photo FROM cat_photos p JOIN cats c ON p.cat_id=c.id WHERE c.id=? AND p.id=?"
      : "SELECT c.photo FROM cats c WHERE c.id=?";
    const img = await DB.prepare(
      sql +
        (editor ? "" : " AND json_extract(c.profile,'$.status') != 'hidden'"),
    )
      .bind(...(asset ? [id, asset] : [id]))
      .first<ArrayBuffer>("photo");
    if (!img?.byteLength && asset && isUpload(asset)) {
      const row = await DB.prepare("SELECT id,profile,edited FROM cats WHERE id=?")
        .bind(id)
        .first<Row>();
      const cat = row && profileFor(row);
      return cat?.images.some((i: string) => i.endsWith("&asset=" + asset)) &&
        (editor || cat.status !== "hidden")
        ? servePhoto(asset, params.get("preview") === "1")
        : json({}, 404);
    }
    return img?.byteLength
      ? new Response(img, {
          headers: {
            "Content-Type": "image/jpeg",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store",
          },
        })
      : json({}, 404);
  }
  const { results } = await DB.prepare(
    "SELECT id,profile,edited FROM cats ORDER BY edited DESC",
  ).all<Row>();
  const profiles = results.map(profileFor);
  for (const cat of initialCats) {
    const saved = profiles.find((p) => p.id === cat.id);
    if (!saved) profiles.push({ ...cat, image: cat.images[0] });
    else {
      if ("video" in cat) saved.video = cat.video;
      saved.virtual ??= "virtual" in cat && cat.virtual;
    }
  }
  const listed = profiles.filter((p) => p.status !== "deleted");
  return json({
    editor,
    signedIn,
    cloudflare: !onSites(req),
    profiles: editor
      ? listed
      : listed
          .filter((p) => p.status !== "hidden")
          .map((p) =>
            p.status === "adopted"
              ? {
                  id: p.id,
                  status: p.status,
                  image: p.image,
                  posted: p.posted,
                  post: p.post,
                  happyStory: p.happyStory,
                }
              : p,
          ),
  });
}
const short = z.string().trim().max(100).default("");
const schema = z.object({
  name: z.string().trim().max(100).default(""),
  bio: z.string().trim().max(2500).default(""),
  story: z.string().trim().max(5000).default(""),
  age: short,
  sex: short,
  location: short,
  contact: short,
  kittenCount: z.number().int().min(2).max(30).optional(),
  bondedPair: z.boolean().default(false),
  whatsappOnly: z.boolean().default(false),
  contactName: short,
  secondName: short,
  secondPhone: short,
  posted: z
    .string()
    .regex(/^$|^20[0-9]{2}-(0[1-9]|1[0-2])$/)
    .default(""),
  post: z
    .string()
    .trim()
    .regex(
      /^$|^https:\/\/(?:www\.)?instagram\.com\/(?:catadoptdelhi\/)?(?:p|reel)\/[a-zA-Z0-9_-]+\/?$/,
    )
    .default(""),
  happyStory: z.string().trim().max(600).default(""),
  vaccinated: short,
  surgery: short,
  dewormed: short,
  litter: short,
  nature: z.string().trim().max(300).default(""),
  reason: z.string().trim().max(300).default(""),
  instagram: z
    .string()
    .trim()
    .regex(/^@?[a-zA-Z0-9_.]{0,30}$/)
    .default(""),
  coords: z
    .tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)])
    .optional(),
  status: z.enum(["adopt", "virtual", "adopted", "hidden"]),
  virtual: z.boolean().default(false),
});
export async function POST(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  const body = z
    .object({
      id: z.string().default(""),
      profile: schema,
      // Existing photo links and newly uploaded photo keys. The first is the main photo.
      photos: z.array(z.string()).max(20),
    })
    .safeParse(await req.json().catch(() => null));
  if (!body.success) return json({}, 400);
  const { id: input, profile: result, photos } = body.data;
  const id = input || crypto.randomUUID();
  const row = input
    ? await DB.prepare("SELECT id,profile,edited FROM cats WHERE id=?")
        .bind(id)
        .first<Row>()
    : null;
  const initial = initialCats.find((c) => c.id === id);
  if (input && (row ? row.profile === deleted : !initial)) return json({}, 404);
  const before: string[] = row
    ? profileFor(row).images
    : (initial?.images ?? []);
  if (new Set(photos).size !== photos.length) return json({}, 400);
  const images: string[] = [];
  for (const item of photos) {
    if (before.includes(item)) images.push(item);
    else if (await hasPhoto(item))
      images.push("/api/cats?photo=" + id + "&asset=" + item);
    else return json({}, 400);
  }
  const removed = before.filter((old) => !images.includes(old));
  const keys = removed
    .map((old) => new URL(old, req.url).searchParams.get("asset") || "")
    .filter(Boolean);
  const writes = keys.map((key) =>
    DB.prepare("DELETE FROM cat_photos WHERE cat_id=? AND id=?").bind(id, key),
  );
  if (removed.some((old) => /^\/api\/cats\?(?!.*&asset=)/.test(old)))
    writes.push(
      DB.prepare("UPDATE cats SET photo=zeroblob(0) WHERE id=?").bind(id),
    );
  const name =
    result.name ||
    (result.bondedPair || result.kittenCount ? "Kittens" : "Unnamed cat");
  const old = row && JSON.parse(row.profile);
  // The link follows the name until the listing is public. After that it stays put.
  const slug = initial
    ? undefined
    : old?.slug && old.status !== "hidden"
      ? old.slug
      : await nameLink(
          DB,
          id,
          result.name,
          result.bondedPair || result.kittenCount ? "kittens" : "cat",
        );
  const profile = JSON.stringify({ ...result, name, images, slug });
  const save = DB.prepare(
    `INSERT INTO cats(id,profile,edited,photo) VALUES(?1,?2,?3,zeroblob(0))
     ON CONFLICT(id) DO UPDATE SET profile=?2,edited=?3`,
  ).bind(id, profile, Date.now());
  await DB.batch([save, ...writes]);
  await deletePhotos(keys.filter(isUpload));
  return json({ id });
}
export async function DELETE(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  const id = new URL(req.url).searchParams.get("id") || "";
  const row = await DB.prepare("SELECT id,profile,edited FROM cats WHERE id=?")
    .bind(id)
    .first<Row>();
  const first = initialCats.some((c) => c.id === id);
  if (row ? row.profile === deleted : !first) return json({}, 404);
  const images: string[] = row ? profileFor(row).images : [];
  await DB.batch([
    DB.prepare("DELETE FROM cat_photos WHERE cat_id=?").bind(id),
    first
      ? DB.prepare(
          `INSERT INTO cats(id,profile,edited,photo) VALUES(?1,?2,?3,zeroblob(0))
           ON CONFLICT(id) DO UPDATE SET profile=?2,edited=?3,photo=zeroblob(0)`,
        ).bind(id, deleted, Date.now())
      : DB.prepare("DELETE FROM cats WHERE id=?").bind(id),
  ]);
  await deletePhotos(
    images
      .map((i) => new URL(i, req.url).searchParams.get("asset") || "")
      .filter(isUpload),
  );
  return json({});
}
